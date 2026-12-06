import { french } from '../../../tools/site-languages'
import { InformationPage, informationMetadata } from '../InformationPage'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return informationMetadata('contact', french)
}

export default function Page() {
  return <InformationPage page="contact" language={french} />
}
