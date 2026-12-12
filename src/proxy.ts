import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  if (/(?:^|,)\s*text\/markdown(?:\s*;|\s*,|\s*$)/i.test(request.headers.get('accept') ?? '')) {
    const response = NextResponse.rewrite(new URL('/home.md', request.url))
    response.headers.set('Vary', 'Accept')
    return response
  }
  return NextResponse.next()
}

export const config = { matcher: '/' }
