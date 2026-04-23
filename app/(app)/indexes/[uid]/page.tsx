import { IndexDetailClient } from './index-detail-client'

export const dynamic = 'force-dynamic'

export default function IndexDetailPage({ params }: { params: { uid: string } }) {
  return <IndexDetailClient uid={params.uid} />
}
