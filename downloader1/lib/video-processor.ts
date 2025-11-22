import { exec } from 'child_process'
import { promisify } from 'util'
import { writeFile, unlink } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

const execAsync = promisify(exec)

interface ProcessingOptions {
  videoId: string
  format: string
  outputPath: string
}

interface ProcessingResult {
  success: boolean
  filePath?: string
  fileSize?: number
  error?: string
  processingTime?: number
}

export class VideoProcessor {
  private tempDir = '/tmp/video-downloads'
  private maxRetries = 3
  private retryDelay = 1000 // ms

  async ensureTempDir(): Promise<void> {
    if (!existsSync(this.tempDir)) {
      await execAsync(`mkdir -p ${this.tempDir}`)
    }
  }

  getFormatCommand(format: string, videoId: string, outputPath: string): string {
    const qualityMap: { [key: string]: string } = {
      'mp4-360p': '18',
      'mp4-720p': '22',
      'mp4-1080p': '137+bestaudio/best',
      'mp4-2160p': '313+bestaudio/best',
      'mp3': 'bestaudio/best',
      'm4a': 'bestaudio/best',
    }

    const quality = qualityMap[format] || '18'
    const audioPostProcessor = format === 'mp3'
      ? '-x --audio-format mp3 --audio-quality 128K'
      : format === 'm4a'
      ? '-x --audio-format m4a --audio-quality 256K'
      : ''

    const command = audioPostProcessor
      ? `yt-dlp -f "${quality}" ${audioPostProcessor} -o "${outputPath}" "https://youtube.com/watch?v=${videoId}"`
      : `yt-dlp -f "${quality}" -o "${outputPath}" "https://youtube.com/watch?v=${videoId}"`

    return command
  }

  async processVideo(options: ProcessingOptions): Promise<ProcessingResult> {
    const startTime = Date.now()
    await this.ensureTempDir()

    let lastError: Error | null = null

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const command = this.getFormatCommand(
          options.format,
          options.videoId,
          options.outputPath
        )

        const { stdout, stderr } = await execAsync(command, {
          timeout: 600000, // 10 minutes
          maxBuffer: 10 * 1024 * 1024, // 10MB
        })

        // Verify file exists
        if (!existsSync(options.outputPath)) {
          throw new Error('Output file not created')
        }

        const { size } = await execAsync(`stat -f%z "${options.outputPath}"`)
          .catch(() => execAsync(`stat -c%s "${options.outputPath}"`))
          .then(({ stdout }) => ({ size: parseInt(stdout) }))

        const processingTime = Date.now() - startTime

        return {
          success: true,
          filePath: options.outputPath,
          fileSize: size,
          processingTime,
        }
      } catch (error) {
        lastError = error as Error
        console.error(`Processing attempt ${attempt} failed:`, lastError)

        if (attempt < this.maxRetries) {
          await new Promise((resolve) =>
            setTimeout(resolve, this.retryDelay * attempt)
          )
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Video processing failed after all retries',
    }
  }

  async cleanup(filePath: string): Promise<void> {
    try {
      if (existsSync(filePath)) {
        await unlink(filePath)
      }
    } catch (error) {
      console.error('Cleanup error:', error)
    }
  }
}

export const videoProcessor = new VideoProcessor()
