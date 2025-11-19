import { readFile, writeFile, unlink, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

interface DownloadChunk {
  index: number
  offset: number
  size: number
  hash: string
  completed: boolean
}

interface DownloadSession {
  id: string
  videoId: string
  format: string
  fileName: string
  totalSize: number
  chunks: DownloadChunk[]
  status: 'pending' | 'downloading' | 'paused' | 'completed' | 'failed'
  createdAt: number
  updatedAt: number
  error?: string
}

export class DownloadManager {
  private sessionsDir = '/tmp/download-sessions'
  private chunkSize = 1024 * 1024 // 1MB chunks
  private sessions: Map<string, DownloadSession> = new Map()

  async initialize(): Promise<void> {
    try {
      if (!existsSync(this.sessionsDir)) {
        await mkdir(this.sessionsDir, { recursive: true })
      }
      await this.loadSessions()
    } catch (error) {
      console.error('Failed to initialize download manager:', error)
    }
  }

  createSession(
    videoId: string,
    format: string,
    fileName: string,
    totalSize: number
  ): string {
    const sessionId = `${videoId}-${format}-${Date.now()}`
    const chunks: DownloadChunk[] = []

    for (let i = 0; i < Math.ceil(totalSize / this.chunkSize); i++) {
      chunks.push({
        index: i,
        offset: i * this.chunkSize,
        size: Math.min(this.chunkSize, totalSize - i * this.chunkSize),
        hash: '',
        completed: false,
      })
    }

    const session: DownloadSession = {
      id: sessionId,
      videoId,
      format,
      fileName,
      totalSize,
      chunks,
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    this.sessions.set(sessionId, session)
    this.saveSession(session)
    return sessionId
  }

  getSession(sessionId: string): DownloadSession | undefined {
    return this.sessions.get(sessionId)
  }

  updateChunkStatus(
    sessionId: string,
    chunkIndex: number,
    completed: boolean,
    hash?: string
  ): void {
    const session = this.sessions.get(sessionId)
    if (!session) return

    const chunk = session.chunks[chunkIndex]
    if (chunk) {
      chunk.completed = completed
      if (hash) chunk.hash = hash
      session.updatedAt = Date.now()

      const allCompleted = session.chunks.every((c) => c.completed)
      if (allCompleted) {
        session.status = 'completed'
      } else {
        session.status = 'downloading'
      }

      this.saveSession(session)
    }
  }

  pauseSession(sessionId: string): void {
    const session = this.sessions.get(sessionId)
    if (session) {
      session.status = 'paused'
      this.saveSession(session)
    }
  }

  resumeSession(sessionId: string): void {
    const session = this.sessions.get(sessionId)
    if (session && session.status === 'paused') {
      session.status = 'downloading'
      this.saveSession(session)
    }
  }

  failSession(sessionId: string, error: string): void {
    const session = this.sessions.get(sessionId)
    if (session) {
      session.status = 'failed'
      session.error = error
      this.saveSession(session)
    }
  }

  getProgress(sessionId: string): number {
    const session = this.sessions.get(sessionId)
    if (!session) return 0

    const completed = session.chunks.filter((c) => c.completed).length
    return Math.round((completed / session.chunks.length) * 100)
  }

  private async saveSession(session: DownloadSession): Promise<void> {
    try {
      const filePath = path.join(this.sessionsDir, `${session.id}.json`)
      await writeFile(filePath, JSON.stringify(session, null, 2))
    } catch (error) {
      console.error('Failed to save session:', error)
    }
  }

  private async loadSessions(): Promise<void> {
    try {
      const fs = await import('fs/promises')
      const files = await fs.readdir(this.sessionsDir)

      for (const file of files) {
        if (file.endsWith('.json')) {
          try {
            const filePath = path.join(this.sessionsDir, file)
            const data = await readFile(filePath, 'utf-8')
            const session = JSON.parse(data) as DownloadSession

            // Only load sessions less than 7 days old
            if (Date.now() - session.createdAt < 7 * 24 * 60 * 60 * 1000) {
              this.sessions.set(session.id, session)
            } else {
              await unlink(filePath)
            }
          } catch (error) {
            console.error(`Failed to load session file ${file}:`, error)
          }
        }
      }
    } catch (error) {
      console.error('Failed to load sessions:', error)
    }
  }

  async cleanupOldSessions(): Promise<void> {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000

    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.createdAt < sevenDaysAgo) {
        this.sessions.delete(sessionId)
        try {
          const filePath = path.join(this.sessionsDir, `${sessionId}.json`)
          if (existsSync(filePath)) {
            await unlink(filePath)
          }
        } catch (error) {
          console.error(`Failed to delete session file ${sessionId}:`, error)
        }
      }
    }
  }
}

export const downloadManager = new DownloadManager()
