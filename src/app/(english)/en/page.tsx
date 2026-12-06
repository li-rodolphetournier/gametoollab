import { pageAlternates } from '../../../tools/routes'
import { HomePage } from '../../(public)/HomePage'

export const dynamic = 'force-dynamic'
export const metadata = { alternates: pageAlternates('en') }

export default function Page() {
  return <HomePage language="en" />
}
