'use client'

import { Card } from '@/components/ui/card'
import { Clock } from 'lucide-react'

export default function DownloadHistory() {
  return (
    <Card className="p-6 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-muted-foreground" />
        <h3 className="font-semibold text-foreground">Recent Downloads</h3>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm text-muted-foreground text-center">
          No downloads yet. Start by entering a YouTube URL above.
        </p>
      </div>
    </Card>
  )
}
