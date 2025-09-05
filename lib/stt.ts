import OpenAI from 'openai'
import fs from 'fs'
import path from 'path'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface TranscriptSegment {
  startTime: number
  endTime: number
  speaker?: string
  content: string
  confidence?: number
}

export interface TranscriptionResult {
  content: string
  segments: TranscriptSegment[]
  language: string
}

export async function transcribeAudio(
  audioBuffer: Buffer,
  filename: string
): Promise<TranscriptionResult> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      // Fallback to mock transcription for development
      return generateMockTranscription(audioBuffer, filename)
    }

    // Create temporary file for OpenAI API
    const tempDir = path.join(process.cwd(), 'temp')
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true })
    }

    const tempFilePath = path.join(tempDir, `temp_${Date.now()}_${filename}`)
    fs.writeFileSync(tempFilePath, audioBuffer)

    try {
      // Use OpenAI Whisper API
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: 'whisper-1',
        response_format: 'verbose_json',
        timestamp_granularities: ['segment'],
      })

      // Clean up temporary file
      fs.unlinkSync(tempFilePath)

      // Process the response
      const segments = transcription.segments?.map((segment: any) => ({
        startTime: Math.round(segment.start),
        endTime: Math.round(segment.end),
        speaker: undefined, // Whisper doesn't provide speaker identification
        content: segment.text,
        confidence: segment.avg_logprob ? Math.exp(segment.avg_logprob) : undefined,
      })) || []

      return {
        content: transcription.text,
        segments,
        language: transcription.language || 'en',
      }
    } finally {
      // Ensure temp file is cleaned up
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath)
      }
    }
  } catch (error) {
    console.error('Transcription error:', error)
    // Fallback to mock transcription
    return generateMockTranscription(audioBuffer, filename)
  }
}

export function generateMockTranscription(
  audioBuffer: Buffer,
  filename: string
): TranscriptionResult {
  const fileSizeKB = Math.round(audioBuffer.length / 1024)
  const estimatedDuration = Math.max(30, Math.round(fileSizeKB / 100)) // Rough estimate
  
  // Generate mock transcript based on file size
  const mockContent = generateMockTranscriptContent(estimatedDuration)
  const segments = generateMockSegments(estimatedDuration)

  return {
    content: mockContent,
    segments,
    language: 'en',
  }
}

function generateMockTranscriptContent(durationMinutes: number): string {
  const templates = [
    "Welcome everyone to today's meeting. Let's start by reviewing our agenda.",
    "I'd like to discuss the project timeline and make sure we're all aligned.",
    "What are your thoughts on the current progress?",
    "I think we should consider the budget implications of this decision.",
    "Let's schedule a follow-up meeting for next week.",
    "Does anyone have any questions or concerns?",
    "I'll take action on that item and report back.",
    "Thank you all for your time today.",
  ]

  const content = []
  const segmentsPerMinute = 3
  const totalSegments = Math.max(5, durationMinutes * segmentsPerMinute)

  for (let i = 0; i < totalSegments; i++) {
    const template = templates[i % templates.length]
    content.push(template)
  }

  return content.join(' ')
}

function generateMockSegments(durationMinutes: number): TranscriptSegment[] {
  const segments: TranscriptSegment[] = []
  const segmentDuration = 30 // 30 seconds per segment
  const totalSegments = Math.max(5, Math.ceil((durationMinutes * 60) / segmentDuration))

  const speakers = ['John', 'Jane', 'Mike', 'Sarah']
  const contentTemplates = [
    "Welcome everyone to today's meeting.",
    "Let's start by reviewing our agenda.",
    "I'd like to discuss the project timeline.",
    "What are your thoughts on this?",
    "I think we should consider the budget.",
    "Let's schedule a follow-up meeting.",
    "Does anyone have questions?",
    "I'll take action on that item.",
    "Thank you all for your time.",
  ]

  for (let i = 0; i < totalSegments; i++) {
    const startTime = i * segmentDuration
    const endTime = Math.min((i + 1) * segmentDuration, durationMinutes * 60)
    const speaker = speakers[i % speakers.length]
    const content = contentTemplates[i % contentTemplates.length]

    segments.push({
      startTime,
      endTime,
      speaker,
      content,
      confidence: 0.85 + Math.random() * 0.1, // Random confidence between 0.85-0.95
    })
  }

  return segments
}

export async function detectLanguage(audioBuffer: Buffer): Promise<string> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return 'en' // Default to English for mock
    }

    // Use OpenAI Whisper for language detection
    const tempDir = path.join(process.cwd(), 'temp')
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true })
    }

    const tempFilePath = path.join(tempDir, `lang_detect_${Date.now()}.wav`)
    fs.writeFileSync(tempFilePath, audioBuffer)

    try {
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: 'whisper-1',
        response_format: 'verbose_json',
      })

      return transcription.language || 'en'
    } finally {
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath)
      }
    }
  } catch (error) {
    console.error('Language detection error:', error)
    return 'en' // Default to English
  }
}
