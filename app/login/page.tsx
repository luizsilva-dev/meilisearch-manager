import { LoginForm } from './login-form'
import { AuthLayout } from '@/components/layouts/auth-layout'

export const dynamic = 'force-dynamic'

export default function LoginPage() {
  return (
    <AuthLayout
      title="Meilisearch Manager"
      description="Informe sua Master Key para acessar o painel."
    >
      <LoginForm />
    </AuthLayout>
  )
}
