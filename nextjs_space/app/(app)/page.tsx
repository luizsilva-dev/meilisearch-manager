import { DashboardClient } from './dashboard-client'
import { PageHeader } from '@/components/layouts/page-header'

export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Visão Geral"
        description="Status, estatísticas e saúde da sua instância Meilisearch."
      />
      <DashboardClient />
    </div>
  )
}
