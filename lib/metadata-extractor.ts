import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export interface VideoMetadata {
  videoId: string
  title: string
  description: string
  thumbnail: string
  duration: number
  channel: string
  estimatedSize: string
  views: number
  uploadDate: string
}

export class MetadataExtractor {
  async extractMetadata(videoId: string): Promise<VideoMetadata> {
    try {
      const command = `yt-dlp --dump-json "https://youtube.com/watch?v=${videoId}"`
      const { stdout } = await execAsync(command, {
        timeout: 30000,
        maxBuffer: 10 * 1024 * 1024,
      })

      const data = JSON.parse(stdout)

      return {
        videoId,
        title: data.title || 'Unknown Title',
        description: data.description || '',
        thumbnail: data.thumbnail || '',
        duration: data.duration || 0,
        channel: data.uploader || 'Unknown Channel',
        views: data.view_count || 0,
        uploadDate: data.upload_date || '',
        estimatedSize: this.estimateFileSize(
          data.format_list || [],
          data.duration || 0
        ),
      }
    } catch (error) {
      console.error('Metadata extraction error:', error)
      throw new Error('Failed to extract video metadata')
    }
  }

  private estimateFileSize(formats: any[], duration: number): string {
    // Rough estimation: 5Mbps for video, 128kbps for audio
    const videoBitrate = 5000 // kbps
    const audioBitrate = 128 // kbps
    const totalBitrate = (videoBitrate + audioBitrate) / 8 // Convert to KB/s

    const sizeInMB = (totalBitrate * duration) / 1024

    if (sizeInMB > 1024) {
      return `${(sizeInMB / 1024).toFixed(1)} GB`
    }
    return `${Math.round(sizeInMB)} MB`
  }
}

export const metadataExtractor = new MetadataExtractor()
