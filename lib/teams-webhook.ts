import crypto from 'crypto'

export async function verifyTeamsWebhook(request: Request): Promise<boolean> {
  try {
    const signature = request.headers.get('x-ms-signature')
    const timestamp = request.headers.get('x-ms-timestamp')
    
    if (!signature || !timestamp) {
      return false
    }

    const body = await request.text()
    const expectedSignature = generateSignature(body, timestamp)
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    )
  } catch (error) {
    console.error('Teams webhook verification error:', error)
    return false
  }
}

function generateSignature(body: string, timestamp: string): string {
  const secret = process.env.TEAMS_WEBHOOK_SECRET!
  const payload = `${timestamp}${body}`
  
  return crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64')
}

export function extractMeetingIdFromUrl(url: string): string | null {
  // Extract meeting ID from Teams recording URL
  // This is a simplified implementation - adjust based on actual Teams API
  const match = url.match(/recordings\/([^\/]+)/)
  return match ? match[1] : null
}
