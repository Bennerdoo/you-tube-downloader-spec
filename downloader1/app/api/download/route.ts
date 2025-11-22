import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'
import { videoProcessor } from '@/lib/video-processor'
import { validateYouTubeURL } from '@/lib/validators'

export async function POST(request: NextRequest) {
  let outputPath: string | null = null

  try {
    const { url, format, videoId } = await request.json()

    if (!url || !format || !videoId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    if (!validateYouTubeURL(url)) {
      return NextResponse.json(
        { error: 'Invalid YouTube URL' },
        { status: 400 }
      )
    }

    // Generate output file path
    const extension = format.split('-')[0]
    const timestamp = Date.now()
    outputPath = path.join('/tmp', `video-${videoId}-${timestamp}.${extension}`)

    // Process video
    const result = await videoProcessor.processVideo({
      videoId,
      format,
      outputPath,
    })

    if (!result.success || !result.filePath) {
      return NextResponse.json(
        { error: result.error || 'Processing failed' },
        { status: 500 }
      )
    }

    // Read file
    const fileBuffer = await readFile(result.filePath)

    // Cleanup
    await videoProcessor.cleanup(result.filePath)

    // Return file
    const mimeType = format.startsWith('mp4')
      ? 'video/mp4'
      : format === 'mp3'
      ? 'audio/mpeg'
      : 'audio/mp4'

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${videoId}.${extension}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Download API error:', error)

    // Cleanup on error
    if (outputPath) {
      await videoProcessor.cleanup(outputPath)
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Download failed' },
      { status: 500 }
    )
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    headers: {
      'Allow': 'POST, OPTIONS',
    },
  })
}
