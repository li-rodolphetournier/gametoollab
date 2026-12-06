import { pageAlternates } from '../../tools/routes'
import { HomePage } from './HomePage'

export const dynamic = 'force-dynamic'
export const metadata = { alternates: pageAlternates('fr') }

export default function Page() {
  return <HomePage language="fr" />
}
