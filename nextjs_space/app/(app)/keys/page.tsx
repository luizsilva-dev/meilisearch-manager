import { KeysClient } from './keys-client'
import { PageHeader } from '@/components/layouts/page-header'

export const dynamic = 'force-dynamic'

export default function KeysPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="API Keys"
        description="Crie e gerencie chaves de API com permissões granulares para cada aplicação."
      />
      <KeysClient />
    </div>
  )
}
