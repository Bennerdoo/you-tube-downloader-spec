'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Moon, Sun } from 'lucide-react'

export default function Header() {
  const [theme, setTheme] = useState<string>('system')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('theme') || 'system'
    setTheme(stored)
  }, [])

  const toggleTheme = () => {
    let newTheme: string

    if (theme === 'light') {
      newTheme = 'dark'
    } else if (theme === 'dark') {
      newTheme = 'system'
    } else {
      newTheme = 'light'
    }

    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)

    const html = document.documentElement

    if (newTheme === 'dark') {
      html.classList.add('dark')
    } else if (newTheme === 'light') {
      html.classList.remove('dark')
    } else {
      // System preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (prefersDark) {
        html.classList.add('dark')
      } else {
        html.classList.remove('dark')
      }
    }
  }

  if (!mounted) return null

  const getCurrentIcon = () => {
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      return <Sun className="w-4 h-4" />
    }
    return <Moon className="w-4 h-4" />
  }

  return (
    <header className="border-b border-border bg-background sticky top-0 z-50 backdrop-blur-sm bg-background/95">
      <div className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-primary-foreground font-bold text-sm">▶</span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-foreground hidden sm:block">
              DownloadTube
            </h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={`Switch to ${theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'} mode`}
          >
            {getCurrentIcon()}
          </Button>
        </div>
      </div>
    </header>
  )
}
