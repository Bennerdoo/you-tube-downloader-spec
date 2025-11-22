import { NextRequest, NextResponse } from 'next/server'
import { metadataExtractor } from '@/lib/metadata-extractor'
import { validateYouTubeURL, extractVideoId } from '@/lib/validators'

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      )
    }

    if (!validateYouTubeURL(url)) {
      return NextResponse.json(
        { error: 'Invalid YouTube URL' },
        { status: 400 }
      )
    }

    const videoId = extractVideoId(url)
    if (!videoId) {
      return NextResponse.json(
        { error: 'Could not extract video ID' },
        { status: 400 }
      )
    }

    // Cache metadata for 1 hour
    const cacheKey = `metadata-${videoId}`
    // You can implement Redis caching here if needed

    const metadata = await metadataExtractor.extractMetadata(videoId)

    return NextResponse.json(metadata, {
      headers: {
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('Extract API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to extract metadata' },
      { status: 500 }
    )
  }
}
