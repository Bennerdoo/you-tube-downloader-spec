interface QueuedJob {
  id: string
  videoId: string
  format: string
  status: 'pending' | 'processing' | 'complete' | 'failed'
  progress: number
  error?: string
  createdAt: number
}

class DownloadQueue {
  private jobs: Map<string, QueuedJob> = new Map()
  private processing: boolean = false
  private maxConcurrent: number = 3

  addJob(videoId: string, format: string): string {
    const id = `${videoId}-${Date.now()}`
    this.jobs.set(id, {
      id,
      videoId,
      format,
      status: 'pending',
      progress: 0,
      createdAt: Date.now(),
    })
    this.processQueue()
    return id
  }

  getJob(id: string): QueuedJob | undefined {
    return this.jobs.get(id)
  }

  updateProgress(id: string, progress: number): void {
    const job = this.jobs.get(id)
    if (job) {
      job.progress = progress
    }
  }

  completeJob(id: string): void {
    const job = this.jobs.get(id)
    if (job) {
      job.status = 'complete'
    }
  }

  failJob(id: string, error: string): void {
    const job = this.jobs.get(id)
    if (job) {
      job.status = 'failed'
      job.error = error
    }
  }

  private processQueue(): void {
    if (this.processing) return
    this.processing = true

    // Process next job in queue
    // This would be implemented with actual background processing
    this.processing = false
  }
}

export const downloadQueue = new DownloadQueue()
