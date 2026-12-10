import type { Metadata } from 'next'

export function localPath(value: string | null | undefined): string | undefined {
  const path = value?.trim()
  return path && /^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(path) ? path : undefined
}

export function validateLocalPath(value: string | null | undefined) {
  return !value || localPath(value) !== undefined || 'Indique un chemin local commen�ant par /, sans domaine, param�tres ni fragment.'
}

export function seoMetadata({
  title, description, path, alternates, canonicalPath, socialTitle, socialDescription, socialImagePath, index = true,
}: {
  title: string; description: string; path: string; alternates: NonNullable<Metadata['alternates']>
  canonicalPath?: string | null; socialTitle?: string | null; socialDescription?: string | null
  socialImagePath?: string | null; index?: boolean
}): Metadata {
  const canonical = localPath(canonicalPath) ?? path
  const image = localPath(socialImagePath)
  const previewTitle = socialTitle?.trim() || title
  const previewDescription = socialDescription?.trim() || description
  return {
    title, description,
    alternates: { ...alternates, canonical },
    robots: index ? undefined : { index: false, follow: true },
    openGraph: { type: 'website', url: canonical, title: previewTitle, description: previewDescription, ...(image && { images: [image] }) },
    twitter: { card: image ? 'summary_large_image' : 'summary', title: previewTitle, description: previewDescription, ...(image && { images: [image] }) },
  }
}
