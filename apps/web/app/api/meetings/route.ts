import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { meetings } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { enqueueJob } from '@/lib/queue'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userMeetings = await db
      .select()
      .from(meetings)
      .where(eq(meetings.userId, session.user.id))
      .orderBy(meetings.createdAt)

    return NextResponse.json(userMeetings)
  } catch (error) {
    console.error('Get meetings error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch meetings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { title, fileKey, fileName } = await request.json()

    if (!title || !fileKey || !fileName) {
      return NextResponse.json(
        { error: 'Title, file key, and file name are required' },
        { status: 400 }
      )
    }

    const [meeting] = await db
      .insert(meetings)
      .values({
        title,
        fileKey,
        fileName,
        userId: session.user.id,
        status: 'pending',
      })
      .returning()

    // Enqueue processing job
    await enqueueJob('process-meeting', {
      meetingId: meeting.id,
      fileKey,
      fileName,
    })

    return NextResponse.json(meeting)
  } catch (error) {
    console.error('Create meeting error:', error)
    return NextResponse.json(
      { error: 'Failed to create meeting' },
      { status: 500 }
    )
  }
}
