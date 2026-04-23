'use client'

import { AppShell } from '@/components/layouts/app-shell'
import { SidebarNav } from './sidebar-nav'

export function AppShellWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      sidebar={<SidebarNav />}
      header={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-medium tracking-tight">Painel</span>
            <span className="text-xs text-muted-foreground hidden sm:inline">— Meilisearch Manager</span>
          </div>
        </div>
      }
    >
      {children}
    </AppShell>
  )
}
