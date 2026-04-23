'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatCard } from '@/components/app/stat-card'
import { Skeleton } from '@/components/ui/skeleton'
import { Activity, Database, FileText, HardDrive, Gauge, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function formatBytes(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`
}

export function DashboardClient() {
  const { data, error, isLoading } = useSWR('/api/meilisearch/overview', fetcher, {
    refreshInterval: 15000,
  })

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    )
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="py-10 flex flex-col items-center text-center gap-2">
          <AlertCircle className="h-6 w-6 text-destructive" />
          <p className="font-medium">Não foi possível carregar os dados</p>
          <p className="text-sm text-muted-foreground">Verifique a configuração do Meilisearch.</p>
        </CardContent>
      </Card>
    )
  }

  const health = data?.health?.status as string | undefined
  const stats = data?.stats
  const version = data?.version
  const indexCount = stats?.indexes ? Object.keys(stats.indexes ?? {}).length : 0
  const totalDocs = stats?.indexes
    ? Object.values<any>(stats.indexes ?? {}).reduce((acc: number, i: any) => acc + (i?.numberOfDocuments ?? 0), 0)
    : 0
  const healthy = health === 'available'

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Activity}
          label="Health"
          value={healthy ? 'Online' : (health || 'Indisponível')}
          hint={version?.pkgVersion ? `v${version.pkgVersion}` : undefined}
          accent={healthy ? 'emerald' : 'rose'}
          isNumeric={false}
        />
        <StatCard icon={Database} label="Índices" value={indexCount} accent="primary" />
        <StatCard icon={FileText} label="Documentos" value={totalDocs} accent="sky" />
        <StatCard
          icon={HardDrive}
          label="Tamanho DB"
          value={formatBytes(stats?.databaseSize)}
          hint={stats?.usedDatabaseSize ? `Em uso: ${formatBytes(stats.usedDatabaseSize)}` : undefined}
          accent="amber"
          isNumeric={false}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Gauge className="h-4 w-4 text-primary" /> Estado do serviço
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <InfoRow label="Status">
              <Badge variant={healthy ? 'default' : 'destructive'}>{health || 'desconhecido'}</Badge>
            </InfoRow>
            <InfoRow label="Versão">
              <span className="font-mono text-sm">{version?.pkgVersion ?? '—'}</span>
            </InfoRow>
            {version?.commitSha && (
              <InfoRow label="Commit">
                <span className="font-mono text-xs text-muted-foreground">{String(version.commitSha).slice(0, 12)}</span>
              </InfoRow>
            )}
            {stats?.lastUpdate && (
              <InfoRow label="Última atualização">
                <span className="font-mono text-xs">{new Date(stats.lastUpdate).toLocaleString('pt-BR')}</span>
              </InfoRow>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-4 w-4 text-primary" /> Índices por documento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats?.indexes && Object.keys(stats.indexes).length > 0 ? (
              Object.entries<any>(stats.indexes).slice(0, 6).map(([uid, info]: [string, any]) => (
                <Link
                  key={uid}
                  href={`/indexes/${encodeURIComponent(uid)}`}
                  className="flex items-center justify-between py-2 px-3 rounded-md bg-muted/40 hover:bg-muted transition-colors"
                >
                  <span className="font-mono text-sm">{uid}</span>
                  <span className="text-sm text-muted-foreground">
                    {(info?.numberOfDocuments ?? 0).toLocaleString('pt-BR')} docs
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">Nenhum índice criado ainda.</p>
            )}
            <div className="pt-2">
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/indexes">Gerenciar índices</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div>{children}</div>
    </div>
  )
}
