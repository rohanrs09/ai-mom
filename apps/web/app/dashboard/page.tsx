import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { meetings } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect('/api/auth/signin')
  }

  const userMeetings = await db
    .select()
    .from(meetings)
    .where(eq(meetings.userId, session.user.id))
    .orderBy(meetings.createdAt)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <Link
            href="/dashboard/upload"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Upload Meeting
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Your Meetings</h2>
          {userMeetings.length === 0 ? (
            <p className="text-gray-500">No meetings yet. Upload your first meeting to get started!</p>
          ) : (
            <div className="space-y-4">
              {userMeetings.map((meeting) => (
                <div key={meeting.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{meeting.title}</h3>
                      <p className="text-gray-600 text-sm">
                        {new Date(meeting.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Status: <span className={`font-medium ${
                          meeting.status === 'completed' ? 'text-green-600' :
                          meeting.status === 'processing' ? 'text-yellow-600' :
                          'text-gray-600'
                        }`}>
                          {meeting.status}
                        </span>
                      </p>
                    </div>
                    <Link
                      href={`/dashboard/meetings/${meeting.id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
