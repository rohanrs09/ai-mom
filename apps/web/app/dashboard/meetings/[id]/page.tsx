import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { meetings, transcripts, momDocuments, actionItems } from '@/lib/schema'
import { eq, and } from 'drizzle-orm'
import Link from 'next/link'

interface MeetingDetailPageProps {
  params: { id: string }
}

export default async function MeetingDetailPage({ params }: MeetingDetailPageProps) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect('/api/auth/signin')
  }

  const [meeting] = await db
    .select()
    .from(meetings)
    .where(
      and(
        eq(meetings.id, params.id),
        eq(meetings.userId, session.user.id)
      )
    )
    .limit(1)

  if (!meeting) {
    redirect('/dashboard')
  }

  const [transcript] = await db
    .select()
    .from(transcripts)
    .where(eq(transcripts.meetingId, meeting.id))
    .limit(1)

  const [momDocument] = await db
    .select()
    .from(momDocuments)
    .where(eq(momDocuments.meetingId, meeting.id))
    .limit(1)

  const meetingActionItems = await db
    .select()
    .from(actionItems)
    .where(eq(actionItems.meetingId, meeting.id))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{meeting.title}</h1>
              <p className="text-gray-600 mt-2">
                Created: {new Date(meeting.createdAt).toLocaleDateString()}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Status: <span className={`font-medium ${
                  meeting.status === 'completed' ? 'text-green-600' :
                  meeting.status === 'processing' ? 'text-yellow-600' :
                  meeting.status === 'failed' ? 'text-red-600' :
                  'text-gray-600'
                }`}>
                  {meeting.status}
                </span>
              </p>
            </div>
          </div>
        </div>

        {meeting.status === 'completed' && momDocument && (
          <>
            {/* Meeting Summary */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Meeting Summary</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed">{momDocument.summary}</p>
              </div>
            </div>

            {/* Key Points */}
            {momDocument.keyPoints && Array.isArray(momDocument.keyPoints) && momDocument.keyPoints.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Key Points</h2>
                <ul className="space-y-2">
                  {momDocument.keyPoints.map((point: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                        {index + 1}
                      </span>
                      <span className="text-gray-700">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Decisions */}
            {momDocument.decisions && Array.isArray(momDocument.decisions) && momDocument.decisions.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Decisions Made</h2>
                <ul className="space-y-2">
                  {momDocument.decisions.map((decision: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="bg-green-100 text-green-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                        ✓
                      </span>
                      <span className="text-gray-700">{decision}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Items */}
            {meetingActionItems.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Action Items</h2>
                <div className="space-y-4">
                  {meetingActionItems.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium">{item.description}</p>
                          {item.assignee && (
                            <p className="text-sm text-gray-600 mt-1">
                              Assigned to: {item.assignee}
                            </p>
                          )}
                          {item.dueDate && (
                            <p className="text-sm text-gray-600">
                              Due: {new Date(item.dueDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.priority === 'high' ? 'bg-red-100 text-red-800' :
                            item.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {item.priority}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === 'completed' ? 'bg-green-100 text-green-800' :
                            item.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transcript */}
            {transcript && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Full Transcript</h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {transcript.content}
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {meeting.status === 'processing' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Meeting</h2>
              <p className="text-gray-600">
                Your meeting is being processed. This may take a few minutes.
              </p>
            </div>
          </div>
        )}

        {meeting.status === 'failed' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="bg-red-100 text-red-800 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                ✗
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Failed</h2>
              <p className="text-gray-600">
                There was an error processing your meeting. Please try uploading again.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
