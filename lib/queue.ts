import { Queue, Worker } from 'bullmq'
import IORedis from 'ioredis'

const connection = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
})

export const meetingQueue = new Queue('meeting-processing', {
  connection,
})

export async function enqueueJob(jobName: string, data: any, options?: any) {
  try {
    const job = await meetingQueue.add(jobName, data, {
      removeOnComplete: 10,
      removeOnFail: 5,
      ...options,
    })
    
    console.log(`Enqueued job ${jobName} with ID: ${job.id}`)
    return job
  } catch (error) {
    console.error('Failed to enqueue job:', error)
    throw error
  }
}

export async function getJobStatus(jobId: string) {
  try {
    const job = await meetingQueue.getJob(jobId)
    if (!job) {
      return null
    }
    
    return {
      id: job.id,
      name: job.name,
      data: job.data,
      progress: job.progress,
      state: await job.getState(),
      returnvalue: job.returnvalue,
      failedReason: job.failedReason,
    }
  } catch (error) {
    console.error('Failed to get job status:', error)
    throw error
  }
}

export async function cancelJob(jobId: string) {
  try {
    const job = await meetingQueue.getJob(jobId)
    if (job) {
      await job.remove()
      return true
    }
    return false
  } catch (error) {
    console.error('Failed to cancel job:', error)
    throw error
  }
}
