import { NextRequest, NextResponse } from 'next/server'
import { rateLimiter } from '@/lib/rate-limiter'

export function middleware(request: NextRequest) {
  // Rate limiting for API routes
  if (request.nextUrl.pathname.startsWith('/api')) {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    const identifier = `${ip}-${request.nextUrl.pathname}`

    if (!rateLimiter.isAllowed(identifier)) {
      return new NextResponse('Too many requests', { status: 429 })
    }

    const remaining = rateLimiter.getRemainingRequests(identifier)
    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
