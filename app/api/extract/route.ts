import { NextResponse } from "next/server";
import ytdl from "ytdl-core";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!ytdl.validateURL(url)) {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    const info = await ytdl.getInfo(url);

    return NextResponse.json({
      title: info.videoDetails.title,
      thumbnail: info.videoDetails.thumbnails?.[0]?.url ?? "",
      formats: info.formats.map(f => ({
        itag: f.itag,
        quality: f.qualityLabel,
        mimeType: f.mimeType,
        hasAudio: f.hasAudio,
        hasVideo: f.hasVideo
      })),
    });

  } catch (error: any) {
    console.error("Extract API error:", error);
    return NextResponse.json({ error: "Failed to extract video." }, { status: 500 });
  }
}


/*import { NextRequest, NextResponse } from 'next/server'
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
  */
