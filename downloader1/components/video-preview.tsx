import { Card } from '@/components/ui/card'
import Image from 'next/image'

export default function VideoPreview({ metadata }: { metadata: any }) {
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${minutes}:${String(secs).padStart(2, '0')}`
  }

  return (
    <Card className="p-6">
      <div className="flex gap-6">
        <div className="relative w-40 h-24 flex-shrink-0">
          {metadata.thumbnail && (
            <Image
              src={metadata.thumbnail || "/placeholder.svg"}
              alt={metadata.title}
              fill
              className="object-cover rounded"
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground mb-2 line-clamp-2">
            {metadata.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {metadata.description}
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span>Duration: {formatDuration(metadata.duration)}</span>
            <span>By: {metadata.channel}</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
