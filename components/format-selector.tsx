import { Card } from '@/components/ui/card'

const FORMATS = [
  { id: 'mp4-360p', label: 'MP4 360p', type: 'video', quality: '360p' },
  { id: 'mp4-720p', label: 'MP4 720p', type: 'video', quality: '720p' },
  { id: 'mp4-1080p', label: 'MP4 1080p', type: 'video', quality: '1080p' },
  { id: 'mp4-2160p', label: 'MP4 4K', type: 'video', quality: '4K' },
  { id: 'mp3', label: 'MP3 Audio', type: 'audio', quality: '128kbps' },
  { id: 'm4a', label: 'M4A Audio', type: 'audio', quality: '256kbps' },
]

export default function FormatSelector({
  selectedFormat,
  onFormatChange,
  fileSize,
}: {
  selectedFormat: string
  onFormatChange: (format: string) => void
  fileSize: string
}) {
  const videoFormats = FORMATS.filter((f) => f.type === 'video')
  const audioFormats = FORMATS.filter((f) => f.type === 'audio')

  return (
    <Card className="p-6">
      <h3 className="font-semibold text-foreground mb-4">Select Format</h3>

      <div className="space-y-4">
        {/* Video Formats */}
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            Video
          </label>
          <div className="grid grid-cols-2 gap-2">
            {videoFormats.map((format) => (
              <button
                key={format.id}
                onClick={() => onFormatChange(format.id)}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  selectedFormat === format.id
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="font-medium text-sm text-foreground">
                  {format.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {format.quality}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Audio Formats */}
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            Audio Only
          </label>
          <div className="grid grid-cols-2 gap-2">
            {audioFormats.map((format) => (
              <button
                key={format.id}
                onClick={() => onFormatChange(format.id)}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  selectedFormat === format.id
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="font-medium text-sm text-foreground">
                  {format.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {format.quality}
                </div>
              </button>
            ))}
          </div>
        </div>

        {fileSize && (
          <div className="text-sm text-muted-foreground pt-2 border-t border-border">
            Estimated size: {fileSize}
          </div>
        )}
      </div>
    </Card>
  )
}
