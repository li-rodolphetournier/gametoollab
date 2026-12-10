import { french } from '../../../tools/site-languages'
import { ListingPage, listingMetadata } from '../ListingPage'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  return listingMetadata(french)
}

export default function Page() {
  return <ListingPage language={french} />
}
