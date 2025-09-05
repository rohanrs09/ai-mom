import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface ActionItem {
  description: string
  assignee?: string
  dueDate?: string
  priority: 'low' | 'medium' | 'high'
}

export interface MeetingSummary {
  summary: string
  keyPoints: string[]
  decisions: string[]
  participants: string[]
  actionItems: ActionItem[]
}

export async function generateMeetingSummary(transcript: string): Promise<MeetingSummary> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      // Fallback to mock data for development
      return generateMockSummary(transcript)
    }

    const prompt = `
Please analyze the following meeting transcript and provide a comprehensive summary with the following structure:

1. A concise summary of the meeting (2-3 paragraphs)
2. Key points discussed (bullet points)
3. Decisions made (bullet points)
4. Participants mentioned (list of names)
5. Action items with assignees and due dates (if mentioned)

Use this JSON format for action items:
{
  "description": "Action item description",
  "assignee": "Person responsible (if mentioned)",
  "dueDate": "YYYY-MM-DD format (if mentioned)",
  "priority": "low|medium|high"
}

Transcript:
${transcript}

Please respond with a JSON object containing:
{
  "summary": "Meeting summary text",
  "keyPoints": ["point1", "point2", ...],
  "decisions": ["decision1", "decision2", ...],
  "participants": ["name1", "name2", ...],
  "actionItems": [action item objects as described above]
}
`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an AI assistant that analyzes meeting transcripts and extracts key information. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
    })

    const response = completion.choices[0]?.message?.content
    if (!response) {
      throw new Error('No response from OpenAI')
    }

    // Parse JSON response
    const parsed = JSON.parse(response)
    
    // Normalize action items
    const normalizedActionItems = parsed.actionItems.map((item: any) => ({
      description: item.description || '',
      assignee: item.assignee || null,
      dueDate: item.dueDate ? normalizeDate(item.dueDate) : null,
      priority: item.priority || 'medium',
    }))

    return {
      summary: parsed.summary || '',
      keyPoints: parsed.keyPoints || [],
      decisions: parsed.decisions || [],
      participants: parsed.participants || [],
      actionItems: normalizedActionItems,
    }
  } catch (error) {
    console.error('AI summary generation error:', error)
    // Fallback to mock data
    return generateMockSummary(transcript)
  }
}

export function generateMockSummary(transcript: string): MeetingSummary {
  const wordCount = transcript.split(' ').length
  const estimatedDuration = Math.ceil(wordCount / 150) // Rough estimate: 150 words per minute

  return {
    summary: `This is a mock summary for a ${estimatedDuration}-minute meeting. The transcript contains ${wordCount} words and covers various topics discussed by the participants.`,
    keyPoints: [
      'Project timeline and milestones discussed',
      'Budget allocation and resource planning',
      'Team responsibilities and assignments',
      'Risk assessment and mitigation strategies',
    ],
    decisions: [
      'Approved the proposed project timeline',
      'Allocated additional budget for Q2 initiatives',
      'Assigned lead developer for the new feature',
    ],
    participants: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson'],
    actionItems: [
      {
        description: 'Prepare detailed project proposal',
        assignee: 'John Doe',
        dueDate: '2024-02-15',
        priority: 'high',
      },
      {
        description: 'Review budget requirements',
        assignee: 'Jane Smith',
        dueDate: '2024-02-10',
        priority: 'medium',
      },
      {
        description: 'Schedule follow-up meeting',
        assignee: 'Mike Johnson',
        dueDate: '2024-02-08',
        priority: 'low',
      },
    ],
  }
}

export function normalizeDate(dateString: string): string | null {
  try {
    // Handle various date formats
    const date = new Date(dateString)
    if (isNaN(date.getTime())) {
      return null
    }
    
    // Return in YYYY-MM-DD format
    return date.toISOString().split('T')[0]
  } catch (error) {
    console.error('Date normalization error:', error)
    return null
  }
}

export async function extractActionItems(transcript: string): Promise<ActionItem[]> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      // Return mock action items
      return generateMockSummary(transcript).actionItems
    }

    const prompt = `
Extract action items from the following meeting transcript. For each action item, identify:
- Description of what needs to be done
- Who is responsible (if mentioned)
- When it's due (if mentioned)
- Priority level (low, medium, high)

Respond with a JSON array of action items in this format:
[
  {
    "description": "Action item description",
    "assignee": "Person responsible (if mentioned)",
    "dueDate": "YYYY-MM-DD format (if mentioned)",
    "priority": "low|medium|high"
  }
]

Transcript:
${transcript}
`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an AI assistant that extracts action items from meeting transcripts. Always respond with valid JSON array.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
    })

    const response = completion.choices[0]?.message?.content
    if (!response) {
      throw new Error('No response from OpenAI')
    }

    const actionItems = JSON.parse(response)
    
    // Normalize and validate action items
    return actionItems.map((item: any) => ({
      description: item.description || '',
      assignee: item.assignee || null,
      dueDate: item.dueDate ? normalizeDate(item.dueDate) : null,
      priority: ['low', 'medium', 'high'].includes(item.priority) ? item.priority : 'medium',
    }))
  } catch (error) {
    console.error('Action item extraction error:', error)
    // Return mock action items as fallback
    return generateMockSummary(transcript).actionItems
  }
}
