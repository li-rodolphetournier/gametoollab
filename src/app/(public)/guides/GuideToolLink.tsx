'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

export function GuideToolLink({ href, guideSlug, toolSlug, children }: {
  href: string; guideSlug: string; toolSlug: string; children: ReactNode
}) {
  return (
    <Link href={href} className="gt-guide-action" onClick={() => {
      // GTM controls consent and event delivery; never send analytics directly here.
      const browser = window as Window & { dataLayer?: unknown[] }
      browser.dataLayer?.push({ event: 'guide_tool_click', guide_slug: guideSlug, tool_slug: toolSlug })
    }}>{children}</Link>
  )
}
