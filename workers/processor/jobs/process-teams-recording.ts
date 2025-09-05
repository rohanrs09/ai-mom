import { Job } from 'bullmq'
import { db } from '@/lib/db'
import { meetings, transcripts, transcriptSegments, momDocuments, actionItems } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { transcribeAudio } from '@/lib/stt'
import { generateMeetingSummary } from '@/lib/ai'

export interface ProcessTeamsRecordingData {
  meetingId: string
  recordingUrl: string
}

export async function processTeamsRecordingJob(data: ProcessTeamsRecordingData) {
  const { meetingId, recordingUrl } = data

  try {
    console.log(`Starting Teams recording processing for meeting ${meetingId}`)

    // Get meeting details
    const [meeting] = await db
      .select()
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1)

    if (!meeting) {
      throw new Error(`Meeting ${meetingId} not found`)
    }

    // Update meeting status to processing
    await db
      .update(meetings)
      .set({ 
        status: 'processing',
        updatedAt: new Date(),
      })
      .where(eq(meetings.id, meetingId))

    // Download Teams recording
    console.log(`Downloading Teams recording: ${recordingUrl}`)
    const response = await fetch(recordingUrl)
    if (!response.ok) {
      throw new Error(`Failed to download Teams recording: ${response.statusText}`)
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer())

    // Transcribe audio
    console.log(`Transcribing Teams recording for meeting ${meetingId}`)
    const transcriptionResult = await transcribeAudio(audioBuffer, 'teams-recording.mp4')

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
    console.log(`Generating summary for Teams meeting ${meetingId}`)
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

    console.log(`Successfully processed Teams recording for meeting ${meetingId}`)

    return {
      meetingId,
      transcriptId: transcript.id,
      momDocumentId: momDocument.id,
      actionItemsCount: summary.actionItems.length,
    }
  } catch (error) {
    console.error(`Error processing Teams recording for meeting ${meetingId}:`, error)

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
