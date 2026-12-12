import { french } from '../../../tools/site-languages'
import { InformationPage, informationMetadata } from '../InformationPage'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return informationMetadata('about', french)
}

export default function Page() {
  return <InformationPage page="about" language={french} />
}
