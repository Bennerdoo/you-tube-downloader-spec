export function validateYouTubeURL(url: string): boolean {
  const patterns = [
    /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[\w-]{11}/,
    /^https?:\/\/(www\.)?youtu\.be\/[\w-]{11}/,
    /^https?:\/\/(www\.)?youtube\.com\/playlist\?list=[\w-]+/,
  ]

  return patterns.some((pattern) => pattern.test(url))
}

export function extractVideoId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
  return match ? match[1] : null
}
