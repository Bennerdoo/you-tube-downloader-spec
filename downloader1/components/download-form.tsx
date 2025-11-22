'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import VideoPreview from './video-preview'
import FormatSelector from './format-selector'
import DownloadProgress from './download-progress'
import { validateYouTubeURL } from '@/lib/validators'

type DownloadState = 'idle' | 'extracting' | 'processing' | 'downloading' | 'complete' | 'error'

export default function DownloadForm() {
  const [url, setUrl] = useState('')
  const [state, setState] = useState<DownloadState>('idle')
  const [metadata, setMetadata] = useState<any>(null)
  const [selectedFormat, setSelectedFormat] = useState('mp4-360p')
  const [error, setError] = useState('')
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (sessionId && (state === 'downloading' || state === 'processing')) {
      pollIntervalRef.current = setInterval(async () => {
        try {
          const response = await fetch(
            `/api/download-status?sessionId=${sessionId}`
          )
          if (response.ok) {
            const data = await response.json()
            setDownloadProgress(data.progress)

            if (data.status === 'completed') {
              setState('complete')
              setDownloadProgress(100)
              clearInterval(pollIntervalRef.current!)
            } else if (data.status === 'failed') {
              setState('error')
              setError('Download failed')
              clearInterval(pollIntervalRef.current!)
            }
          }
        } catch (err) {
          console.error('Failed to poll status:', err)
        }
      }, 1000)
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
      }
    }
  }, [sessionId, state])

  const handleExtractMetadata = async () => {
    if (!url.trim()) {
      setError('Please enter a YouTube URL')
      return
    }

    if (!validateYouTubeURL(url)) {
      setError('Invalid YouTube URL. Please enter a valid link')
      return
    }

    try {
      setError('')
      setState('extracting')
      abortControllerRef.current = new AbortController()

      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error(await response.text())
      }

      const data = await response.json()
      setMetadata(data)
      setState('idle')
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to extract video metadata')
        setState('error')
      }
    }
  }

  const handleDownload = async () => {
    if (!metadata) return

    try {
      setError('')
      setState('processing')
      setDownloadProgress(0)

      abortControllerRef.current = new AbortController()

      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          format: selectedFormat,
          videoId: metadata.videoId,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error(await response.text())
      }

      const data = await response.json()
      setSessionId(data.sessionId)
      setState('downloading')
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Download failed. Please try again')
        setState('error')
      }
    }
  }

  const handleCancel = () => {
    abortControllerRef.current?.abort()
    setState('idle')
    setDownloadProgress(0)
  }

  return (
    <div className="space-y-6">
      {/* URL Input */}
      <Card className="p-6">
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-foreground mb-2 block">
              YouTube URL
            </span>
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleExtractMetadata()}
                disabled={state !== 'idle' && state !== 'error'}
                className="flex-1"
              />
              <Button
                onClick={handleExtractMetadata}
                disabled={!url.trim() || state !== 'idle'}
                loading={state === 'extracting'}
              >
                Extract
              </Button>
            </div>
          </label>
          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded p-3">
              {error}
            </div>
          )}
        </div>
      </Card>

      {/* Video Preview */}
      {metadata && (
        <>
          <VideoPreview metadata={metadata} />
          <FormatSelector
            selectedFormat={selectedFormat}
            onFormatChange={setSelectedFormat}
            fileSize={metadata.estimatedSize}
          />
          <DownloadProgress
            state={state}
            progress={downloadProgress}
            onDownload={handleDownload}
            onCancel={handleCancel}
          />
        </>
      )}
    </div>
  )
}
