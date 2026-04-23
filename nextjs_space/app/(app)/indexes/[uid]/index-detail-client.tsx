'use client'

import { useState } from 'react'
import useSWR from 'swr'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/layouts/page-header'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { ArrowLeft, Plus, Trash2, Search, Database, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/app/empty-state'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function formatBytes(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`
}

export function IndexDetailClient({ uid }: { uid: string }) {
  const { data: info, isLoading: infoLoading, mutate: mutateInfo } = useSWR(`/api/indexes/${encodeURIComponent(uid)}`, fetcher, { refreshInterval: 15000 })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/indexes"><ArrowLeft className="h-4 w-4 mr-1.5" /> Índices</Link>
        </Button>
      </div>
      <PageHeader
        title={uid}
        description="Detalhes, estatísticas e documentos deste índice."
        actions={
          <Button asChild variant="outline">
            <Link href={`/search?index=${encodeURIComponent(uid)}`}>
              <Search className="h-4 w-4 mr-1.5" /> Testar busca
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">Documentos</CardTitle></CardHeader>
          <CardContent>
            {infoLoading ? <Skeleton className="h-8 w-24" /> : (
              <span className="font-display text-3xl font-semibold">
                {(info?.stats?.numberOfDocuments ?? 0).toLocaleString('pt-BR')}
              </span>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">Chave Primária</CardTitle></CardHeader>
          <CardContent>
            {infoLoading ? <Skeleton className="h-8 w-24" /> : (
              <span className="font-mono text-sm">{info?.index?.primaryKey || '—'}</span>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">Indexando</CardTitle></CardHeader>
          <CardContent>
            {infoLoading ? <Skeleton className="h-8 w-24" /> : (
              <span className="font-medium">{info?.stats?.isIndexing ? 'Sim' : 'Não'}</span>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="docs">
        <TabsList>
          <TabsTrigger value="docs"><FileText className="h-3.5 w-3.5 mr-1.5" />Documentos</TabsTrigger>
          <TabsTrigger value="info"><Database className="h-3.5 w-3.5 mr-1.5" />Informações</TabsTrigger>
        </TabsList>
        <TabsContent value="docs" className="mt-4">
          <DocumentsPanel uid={uid} onChange={() => mutateInfo()} />
        </TabsContent>
        <TabsContent value="info" className="mt-4 space-y-3">
          <Card>
            <CardContent className="p-4 space-y-2 text-sm">
              <InfoRow label="UID" value={info?.index?.uid || uid} mono />
              <InfoRow label="Chave primária" value={info?.index?.primaryKey || '—'} mono />
              <InfoRow label="Criado em" value={info?.index?.createdAt ? new Date(info.index.createdAt).toLocaleString('pt-BR') : '—'} />
              <InfoRow label="Atualizado em" value={info?.index?.updatedAt ? new Date(info.index.updatedAt).toLocaleString('pt-BR') : '—'} />
              <InfoRow label="Número de documentos" value={(info?.stats?.numberOfDocuments ?? 0).toLocaleString('pt-BR')} />
              <InfoRow label="Campos distribuídos" value={info?.stats?.fieldDistribution ? Object.keys(info.stats.fieldDistribution).length + ' campos' : '—'} />
            </CardContent>
          </Card>
          {info?.stats?.fieldDistribution && Object.keys(info.stats.fieldDistribution).length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Distribuição de campos</CardTitle></CardHeader>
              <CardContent className="space-y-1.5">
                {Object.entries<number>(info.stats.fieldDistribution).map(([field, count]) => (
                  <div key={field} className="flex items-center justify-between text-sm py-1">
                    <span className="font-mono">{field}</span>
                    <span className="text-muted-foreground">{Number(count).toLocaleString('pt-BR')}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? 'font-mono text-xs' : ''}>{value}</span>
    </div>
  )
}

function DocumentsPanel({ uid, onChange }: { uid: string; onChange: () => void }) {
  const [page, setPage] = useState(0)
  const limit = 20
  const { data, error, isLoading, mutate } = useSWR(
    `/api/indexes/${encodeURIComponent(uid)}/documents?limit=${limit}&offset=${page * limit}`,
    fetcher
  )
  const [addOpen, setAddOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const [deleteDocId, setDeleteDocId] = useState<string | null>(null)

  const docs: any[] = data?.results ?? []
  const total: number = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / limit))

  const filtered = filter
    ? docs.filter((d) => JSON.stringify(d).toLowerCase().includes(filter.toLowerCase()))
    : docs

  const confirmDelete = async () => {
    if (!deleteDocId) return
    const res = await fetch(`/api/indexes/${encodeURIComponent(uid)}/documents/${encodeURIComponent(deleteDocId)}`, {
      method: 'DELETE',
    })
    if (res.ok) { toast.success('Documento marcado para remoção'); mutate(); onChange() }
    else { const j = await res.json().catch(() => ({})); toast.error(j?.error || 'Falha') }
    setDeleteDocId(null)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrar resultados nesta página..." className="max-w-sm" />
        <div className="ml-auto flex items-center gap-2">
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="h-4 w-4 mr-1.5" /> Adicionar documento</Button>
            </DialogTrigger>
            <AddDocumentDialog uid={uid} onDone={() => { setAddOpen(false); mutate(); onChange() }} />
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : error ? (
        <Card><CardContent className="py-6 text-center text-sm text-muted-foreground">Erro ao carregar documentos.</CardContent></Card>
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileText} title="Nenhum documento encontrado" description="Adicione documentos via JSON ou use a API de importação em lote." />
      ) : (
        <div className="space-y-2">
          {filtered.map((doc, i) => {
            const docId = (doc?.id ?? doc?._id ?? null)
            return (
              <Card key={i} className="hover:shadow-md transition-shadow">
                <CardContent className="p-3 flex items-start gap-3">
                  <pre className="text-xs font-mono bg-muted/50 rounded p-2 overflow-x-auto flex-1 max-h-60">
                    {JSON.stringify(doc, null, 2)}
                  </pre>
                  {docId != null && /^[A-Za-z0-9_-]+$/.test(String(docId)) && (
                    <Button size="sm" variant="ghost" onClick={() => setDeleteDocId(String(docId))} className="text-muted-foreground hover:text-destructive shrink-0">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{total.toLocaleString('pt-BR')} documentos · página {page + 1} de {totalPages}</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Anterior</Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>Próxima</Button>
        </div>
      </div>

      <AlertDialog open={!!deleteDocId} onOpenChange={(v) => !v && setDeleteDocId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar documento?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação é irreversível.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Deletar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function AddDocumentDialog({ uid, onDone }: { uid: string; onDone: () => void }) {
  const [json, setJson] = useState('{\n  "id": 1,\n  "nome": "Exemplo"\n}')
  const [primaryKey, setPrimaryKey] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async () => {
    let parsed: any
    try { parsed = JSON.parse(json) } catch { toast.error('JSON inválido'); return }
    setLoading(true)
    try {
      const res = await fetch(`/api/indexes/${encodeURIComponent(uid)}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ document: parsed, primaryKey: primaryKey || undefined }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) { toast.error(j?.error || 'Falha ao enviar'); return }
      toast.success('Documento enviado (indexação assíncrona)')
      onDone()
    } finally {
      setLoading(false)
    }
  }

  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Adicionar documento</DialogTitle>
        <DialogDescription>Envie um objeto JSON ou um array de objetos.</DialogDescription>
      </DialogHeader>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="d-pk">Chave primária (opcional, só no primeiro envio)</Label>
          <Input id="d-pk" value={primaryKey} onChange={(e) => setPrimaryKey(e.target.value)} placeholder="id" className="font-mono" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="d-json">Documento JSON</Label>
          <Textarea id="d-json" value={json} onChange={(e) => setJson(e.target.value)} rows={12} className="font-mono text-xs" />
        </div>
      </div>
      <DialogFooter>
        <Button onClick={onSubmit} loading={loading} disabled={loading}>Enviar</Button>
      </DialogFooter>
    </DialogContent>
  )
}
