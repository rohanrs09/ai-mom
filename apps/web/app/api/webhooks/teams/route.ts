import { NextRequest, NextResponse } from 'next/server'
import { verifyTeamsWebhook } from '@/lib/teams-webhook'
import { enqueueJob } from '@/lib/queue'

export async function POST(request: NextRequest) {
  try {
    // Verify Teams webhook signature
    const isValid = await verifyTeamsWebhook(request)
    
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const body = await request.json()
    
    // Handle different Teams webhook events
    if (body.value) {
      for (const notification of body.value) {
        if (notification.changeType === 'created' && notification.resource.includes('/recordings/')) {
          // New recording created
          const recordingUrl = notification.resource
          const meetingId = extractMeetingIdFromUrl(recordingUrl)
          
          if (meetingId) {
            await enqueueJob('process-teams-recording', {
              meetingId,
              recordingUrl,
            })
          }
        }
      }
    }

    return NextResponse.json({ message: 'Webhook processed' })
  } catch (error) {
    console.error('Teams webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

function extractMeetingIdFromUrl(url: string): string | null {
  // Extract meeting ID from Teams recording URL
  // This is a simplified implementation - adjust based on actual Teams API
  const match = url.match(/recordings\/([^\/]+)/)
  return match ? match[1] : null
}
