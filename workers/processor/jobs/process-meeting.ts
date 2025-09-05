import { Job } from 'bullmq'
import { db } from '@/lib/db'
import { meetings, transcripts, transcriptSegments, momDocuments, actionItems } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { downloadFile } from '@/lib/storage'
import { transcribeAudio } from '@/lib/stt'
import { generateMeetingSummary } from '@/lib/ai'

export interface ProcessMeetingData {
  meetingId: string
  fileKey?: string
  fileName?: string
}

export async function processMeetingJob(data: ProcessMeetingData) {
  const { meetingId, fileKey, fileName } = data

  try {
    console.log(`Starting processing for meeting ${meetingId}`)

    // Update meeting status to processing
    await db
      .update(meetings)
      .set({ 
        status: 'processing',
        updatedAt: new Date(),
      })
      .where(eq(meetings.id, meetingId))

    // Get meeting details
    const [meeting] = await db
      .select()
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1)

    if (!meeting) {
      throw new Error(`Meeting ${meetingId} not found`)
    }

    // Download audio file
    console.log(`Downloading file: ${meeting.fileKey}`)
    const audioBuffer = await downloadFile(meeting.fileKey)

    // Transcribe audio
    console.log(`Transcribing audio for meeting ${meetingId}`)
    const transcriptionResult = await transcribeAudio(audioBuffer, meeting.fileName)

    // Save transcript
    const [transcript] = await db
      .insert(transcripts)
      .values({
        meetingId,
        content: transcriptionResult.content,
        language: transcriptionResult.language,
        confidence: JSON.stringify({ average: 0.9 }), // Mock confidence
      })
      .returning()

    // Save transcript segments
    if (transcriptionResult.segments.length > 0) {
      const segmentData = transcriptionResult.segments.map(segment => ({
        transcriptId: transcript.id,
        startTime: segment.startTime,
        endTime: segment.endTime,
        speaker: segment.speaker,
        content: segment.content,
        confidence: segment.confidence ? JSON.stringify({ confidence: segment.confidence }) : null,
      }))

      await db.insert(transcriptSegments).values(segmentData)
    }

    // Generate meeting summary and action items
    console.log(`Generating summary for meeting ${meetingId}`)
    const summary = await generateMeetingSummary(transcriptionResult.content)

    // Save MOM document
    const [momDocument] = await db
      .insert(momDocuments)
      .values({
        meetingId,
        summary: summary.summary,
        keyPoints: summary.keyPoints,
        decisions: summary.decisions,
        participants: summary.participants,
      })
      .returning()

    // Save action items
    if (summary.actionItems.length > 0) {
      const actionItemData = summary.actionItems.map(item => ({
        meetingId,
        momDocumentId: momDocument.id,
        description: item.description,
        assignee: item.assignee,
        dueDate: item.dueDate ? new Date(item.dueDate) : null,
        priority: item.priority,
        status: 'pending',
      }))

      await db.insert(actionItems).values(actionItemData)
    }

    // Update meeting status to completed
    await db
      .update(meetings)
      .set({ 
        status: 'completed',
        updatedAt: new Date(),
      })
      .where(eq(meetings.id, meetingId))

    console.log(`Successfully processed meeting ${meetingId}`)

    return {
      meetingId,
      transcriptId: transcript.id,
      momDocumentId: momDocument.id,
      actionItemsCount: summary.actionItems.length,
    }
  } catch (error) {
    console.error(`Error processing meeting ${meetingId}:`, error)

    // Update meeting status to failed
    await db
      .update(meetings)
      .set({ 
        status: 'failed',
        updatedAt: new Date(),
      })
      .where(eq(meetings.id, meetingId))

    throw error
  }
}
