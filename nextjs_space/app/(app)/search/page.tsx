import { Suspense } from 'react'
import { SearchClient } from './search-client'
import { PageHeader } from '@/components/layouts/page-header'

export const dynamic = 'force-dynamic'

export default function SearchPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Teste de Busca"
        description="Experimente consultas com filtros, ordenação e veja os resultados ao vivo."
      />
      <Suspense fallback={null}>
        <SearchClient />
      </Suspense>
    </div>
  )
}
