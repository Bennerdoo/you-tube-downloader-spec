import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CheckCircle2, AlertCircle } from 'lucide-react'

type DownloadState = 'idle' | 'extracting' | 'processing' | 'downloading' | 'complete' | 'error'

interface DownloadProgressProps {
  state: DownloadState
  progress: number
  onDownload: () => void
  onCancel: () => void
}

export default function DownloadProgress({
  state,
  progress,
  onDownload,
  onCancel,
}: DownloadProgressProps) {
  const getStatusLabel = (): string => {
    const labels: { [key in DownloadState]: string } = {
      idle: 'Ready to download',
      extracting: 'Extracting metadata',
      processing: 'Processing video',
      downloading: 'Downloading',
      complete: 'Download complete',
      error: 'Download failed',
    }
    return labels[state]
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {/* Progress Bar */}
        {(state === 'processing' || state === 'downloading') && (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-foreground font-medium">
                {getStatusLabel()}
              </span>
              <span className="text-muted-foreground font-mono">
                {progress}%
              </span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-300 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Status Messages */}
        {state === 'complete' && (
          <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 rounded-lg p-3 border border-green-200 dark:border-green-800/50">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{getStatusLabel()}</span>
          </div>
        )}

        {state === 'error' && (
          <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-lg p-3 border border-red-200 dark:border-red-800/50">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>Download failed. Please try again.</span>
          </div>
        )}

        {state === 'idle' && (
          <div className="text-sm text-muted-foreground text-center py-2">
            Select a format and click download to begin
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {state === 'idle' || state === 'complete' || state === 'error' ? (
            <>
              <Button onClick={onDownload} className="flex-1">
                {state === 'complete' ? 'Download Again' : 'Download Video'}
              </Button>
              {state === 'complete' && (
                <Button onClick={onCancel} variant="outline">
                  Clear
                </Button>
              )}
            </>
          ) : (
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
