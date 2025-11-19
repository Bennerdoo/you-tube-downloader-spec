import DownloadForm from '@/components/download-form'
import DownloadHistory from '@/components/download-history'
import { FeatureCard } from '@/components/feature-card'

export const metadata = {
  title: 'YouTube Video Downloader - Fast & Reliable',
  description: 'Download YouTube videos in high quality with resumable downloads and reliable processing',
}

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12 md:mb-16">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4 md:mb-6 text-balance leading-tight">
              Download YouTube Videos
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
              Fast, reliable downloads with resumable streaming, automatic retry, and support for multiple formats
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-12 md:mb-16">
            <div className="lg:col-span-2">
              <DownloadForm />
            </div>
            <div className="lg:col-span-1">
              <DownloadHistory />
            </div>
          </div>

          {/* Features Grid */}
          <div className="space-y-4 mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6 text-balance">
              Why Choose DownloadTube?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              <FeatureCard
                title="Lightning Fast"
                description="Optimized processing pipeline for rapid conversions across all video formats and qualities"
              />
              <FeatureCard
                title="Resumable Downloads"
                description="Download reliably even with unstable connections. Pause and resume your downloads anytime"
              />
              <FeatureCard
                title="Multiple Formats"
                description="MP4 from 360p to 4K, plus MP3 and M4A audio with automatic file size estimation"
              />
              <FeatureCard
                title="Auto Retry"
                description="Automatic retry logic with smart backoff ensures downloads complete even after failures"
              />
              <FeatureCard
                title="Privacy First"
                description="All processing happens securely on our servers. Videos are not stored or shared"
              />
              <FeatureCard
                title="No Limits"
                description="Download as many videos as you want. No restrictions on video length or quality"
              />
            </div>
          </div>

          {/* CTA Section */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border border-border p-8 md:p-12 text-center">
            <h3 className="text-xl md:text-2xl font-semibold text-foreground mb-3">
              Ready to get started?
            </h3>
            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              Paste a YouTube URL above and choose your preferred format. Downloads start instantly!
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
