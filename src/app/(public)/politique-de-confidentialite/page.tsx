import { french } from '../../../tools/site-languages'
import { InformationPage, informationMetadata } from '../InformationPage'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return informationMetadata('privacy', french)
}

export default function Page() {
  return <InformationPage page="privacy" language={french} />
}
