import { NextRequest, NextResponse } from 'next/server'
import { downloadManager } from '@/lib/download-manager'

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      )
    }

    const session = downloadManager.getSession(sessionId)

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    const progress = downloadManager.getProgress(sessionId)

    return NextResponse.json({
      sessionId,
      status: session.status,
      progress,
      chunks: session.chunks.map((c) => ({
        index: c.index,
        completed: c.completed,
      })),
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    })
  } catch (error) {
    console.error('Download status error:', error)
    return NextResponse.json(
      { error: 'Failed to get download status' },
      { status: 500 }
    )
  }
}
