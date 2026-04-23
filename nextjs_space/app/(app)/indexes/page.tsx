import { IndexesClient } from './indexes-client'
import { PageHeader } from '@/components/layouts/page-header'

export const dynamic = 'force-dynamic'

export default function IndexesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Índices"
        description="Gerencie os índices de busca — crie, visualize estatísticas e administre documentos."
      />
      <IndexesClient />
    </div>
  )
}
