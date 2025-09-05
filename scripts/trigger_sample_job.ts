import { enqueueJob } from '@/lib/queue'

async function triggerSampleJob() {
  try {
    console.log('Triggering sample meeting processing job...')

    const jobData = {
      meetingId: 'sample-meeting-id',
      fileKey: 'meetings/sample-audio.mp3',
      fileName: 'sample-meeting.mp3',
    }

    const job = await enqueueJob('process-meeting', jobData, {
      delay: 1000, // 1 second delay
    })

    console.log(`Sample job enqueued with ID: ${job.id}`)
    console.log('Job data:', jobData)
    console.log('\nTo monitor the job, you can:')
    console.log('1. Check the Redis queue dashboard')
    console.log('2. Run the worker: npm run worker')
    console.log('3. Check the database for updated meeting status')

  } catch (error) {
    console.error('Failed to trigger sample job:', error)
    process.exit(1)
  }
}

// Run the script
triggerSampleJob()
