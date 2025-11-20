import { NextResponse } from "next/server";
import ytdl from "ytdl-core";
import path from "path";
import fs from "fs";
import { spawn } from "child_process";
import { Readable, Writable } from "stream";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json(
        { error: "Missing URL" },
        { status: 400 }
      );
    }

    // Cross-platform temporary download directory
    const downloadDir = path.join(process.cwd(), "tmp", "video-downloads");

    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }

    // Get YouTube metadata
    const videoInfo = await ytdl.getInfo(url);
    const safeTitle = videoInfo.videoDetails.title.replace(/[^a-z0-9]/gi, "_");
    const outputFile = path.join(downloadDir, `${safeTitle}.mp4`);

    // 🔥 Spawn FFmpeg for merging video + audio
    const ffmpegProcess = spawn(
      "ffmpeg",
      [
        "-i", "pipe:3",       // video stream
        "-i", "pipe:4",       // audio stream
        "-f", "mp4",
        "-map", "0:v",
        "-map", "1:a",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-y",
        outputFile
      ],
      {
        stdio: ["pipe", "pipe", "pipe", "pipe", "pipe"]
      }
    );

    const videoStream = ytdl(url, { quality: "highestvideo" });
    const audioStream = ytdl(url, { quality: "highestaudio" });

    // Explicit typed streams
    const ffmpegInputVideo = ffmpegProcess.stdio[3] as Writable;
    const ffmpegInputAudio = ffmpegProcess.stdio[4] as Writable;

    // Pipe YouTube → FFmpeg
    videoStream.pipe(ffmpegInputVideo);
    audioStream.pipe(ffmpegInputAudio);

    // Wait for completion
    return await new Promise((resolve) => {
      ffmpegProcess.on("close", (code) => {
        if (code === 0) {
          resolve(
            NextResponse.json({
              success: true,
              file: `/tmp/video-downloads/${safeTitle}.mp4`,
            })
          );
        } else {
          resolve(
            NextResponse.json(
              { error: "FFmpeg failed to process the video." },
              { status: 500 }
            )
          );
        }
      });
    });

  } catch (error: any) {
    console.error("Download API error:", error);
    return NextResponse.json({ error: "Download failed." }, { status: 500 });
  }
}

/*import { NextRequest, NextResponse } from 'next/server'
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
        'Content-Length': /*fileBuffer.length.toString(),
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
} */