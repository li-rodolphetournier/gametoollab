import { french } from '../../../../tools/site-languages'
import { ToolPage, toolMetadata } from '../../ToolPage'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  return toolMetadata((await params).slug, french)
}

export default async function Page({ params }: Props) {
  return <ToolPage slug={(await params).slug} language={french} />
}
