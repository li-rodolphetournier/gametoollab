import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import { SeoWorkspace } from './SeoWorkspace'

export async function SeoTool() {
  let live = false
  if (process.env.DATAFORSEO_LOGIN && process.env.DATAFORSEO_PASSWORD) {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers(), canSetHeaders: false })
    live = user?.role === 'admin'
  }
  return <SeoWorkspace live={live} />
}
