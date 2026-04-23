import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { AppShellWrapper } from '@/components/app/app-shell-wrapper'

export const dynamic = 'force-dynamic'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  if (!getSession()) {
    redirect('/login')
  }
  return <AppShellWrapper>{children}</AppShellWrapper>
}
