import { NextRequest, NextResponse } from 'next/server'
import { downloadManager } from '@/lib/download-manager'

export async function POST(request: NextRequest) {
  try {
    const { sessionId, action } = await request.json()

    if (!sessionId || !action) {
      return NextResponse.json(
        { error: 'Session ID and action are required' },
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

    if (action === 'pause') {
      downloadManager.pauseSession(sessionId)
    } else if (action === 'resume') {
      downloadManager.resumeSession(sessionId)
    } else {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true, status: session.status })
  } catch (error) {
    console.error('Resume download error:', error)
    return NextResponse.json(
      { error: 'Failed to update download' },
      { status: 500 }
    )
  }
}
