import { french } from '../../tools/site-languages'
import { HomePage, homeMetadata } from './HomePage'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return homeMetadata(french)
}

export default function Page() {
  return <HomePage language={french} />
}
