import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload({
  poweredByHeader: false,
  async redirects() {
    return [{
      source: '/:path*',
      has: [{ type: 'host', value: 'www\\.gamertoollab\\.com' }],
      destination: 'https://gamertoollab.com/:path*',
      permanent: true,
    }]
  },
  async headers() {
    return [{
      source: '/branding/gamertoollab-header-v1-:width(360|720|1080).webp',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }, {
      source: '/manifest.webmanifest',
      headers: [{ key: 'Cache-Control', value: 'no-cache, must-revalidate' }],
    }, {
      source: '/sw.js',
      headers: [{ key: 'Cache-Control', value: 'no-cache, must-revalidate' }],
    }]
  },
})

