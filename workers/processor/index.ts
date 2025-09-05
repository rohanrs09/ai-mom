import { Worker } from 'bullmq'
import IORedis from 'ioredis'
import { processMeetingJob } from './jobs/process-meeting'
import { processTeamsRecordingJob } from './jobs/process-teams-recording'

const connection = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
})

const worker = new Worker(
  'meeting-processing',
  async (job) => {
    console.log(`Processing job ${job.id} of type ${job.name}`)
    
    switch (job.name) {
      case 'process-meeting':
        return await processMeetingJob(job.data)
      case 'process-teams-recording':
        return await processTeamsRecordingJob(job.data)
      default:
        throw new Error(`Unknown job type: ${job.name}`)
    }
  },
  {
    connection,
    concurrency: 5,
    removeOnComplete: 10,
    removeOnFail: 5,
  }
)

worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`)
})

worker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err)
})

worker.on('error', (err) => {
  console.error('Worker error:', err)
})

console.log('Meeting processor worker started')

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down worker...')
  await worker.close()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.log('Shutting down worker...')
  await worker.close()
  process.exit(0)
})
