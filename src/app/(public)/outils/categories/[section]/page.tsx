import { french } from '../../../../../tools/site-languages'
import { ListingPage, listingMetadata } from '../../../ListingPage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ section: string }> }

export async function generateMetadata({ params }: Props) {
  return listingMetadata(french, (await params).section)
}

export default async function Page({ params }: Props) {
  return <ListingPage language={french} sectionId={(await params).section} />
}
