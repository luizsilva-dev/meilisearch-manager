'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, KeyRound, Database, Search, LogOut, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ThemeToggle } from '@/components/theme-toggle'

const items = [
  { href: '/', label: 'Visão Geral', icon: LayoutDashboard },
  { href: '/keys', label: 'API Keys', icon: KeyRound },
  { href: '/indexes', label: 'Índices', icon: Database },
  { href: '/search', label: 'Teste de Busca', icon: Search },
]

export function SidebarNav() {
  const pathname = usePathname() || '/'
  const router = useRouter()

  const onLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      toast.success('Sessão encerrada')
      router.replace('/login')
    } catch {
      toast.error('Erro ao sair')
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-2 pb-6 pt-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <div className="font-display text-sm font-semibold tracking-tight leading-tight">Meilisearch</div>
          <div className="text-xs text-muted-foreground leading-tight">Manager</div>
        </div>
      </div>
      <nav className="flex-1 space-y-1">
        {items.map((it) => {
          const active = it.href === '/'
            ? pathname === '/'
            : pathname === it.href || pathname.startsWith(it.href + '/')
          const Icon = it.icon
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                'group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className={cn('h-4 w-4', active ? 'text-primary' : '')} />
              {it.label}
            </Link>
          )
        })}
      </nav>
      <div className="mt-4 space-y-2 pt-4 border-t">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs text-muted-foreground">Tema</span>
          <ThemeToggle />
        </div>
        <Button onClick={onLogout} variant="ghost" className="w-full justify-start text-muted-foreground" size="sm">
          <LogOut className="h-4 w-4 mr-2" /> Sair
        </Button>
      </div>
    </div>
  )
}
