'use client'

import { useState } from 'react'
import useSWR from 'swr'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Plus, Database, Trash2, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/app/empty-state'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function IndexesClient() {
  const { data, error, isLoading, mutate } = useSWR('/api/indexes?limit=500', fetcher, { refreshInterval: 20000 })
  const [createOpen, setCreateOpen] = useState(false)
  const [deleteIdx, setDeleteIdx] = useState<any>(null)

  const indexes: any[] = data?.results ?? []

  const confirmDelete = async () => {
    if (!deleteIdx) return
    const res = await fetch(`/api/indexes/${encodeURIComponent(deleteIdx.uid)}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Índice marcado para remoção')
      mutate()
    } else {
      const j = await res.json().catch(() => ({}))
      toast.error(j?.error || 'Falha ao deletar')
    }
    setDeleteIdx(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1.5" /> Novo Índice</Button>
          </DialogTrigger>
          <CreateIndexDialog onDone={() => { setCreateOpen(false); mutate() }} />
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : error ? (
        <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Erro ao carregar índices.</CardContent></Card>
      ) : indexes.length === 0 ? (
        <EmptyState icon={Database} title="Nenhum índice ainda" description="Crie um índice para começar a adicionar e buscar documentos." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {indexes.map((idx) => (
            <Card key={idx.uid} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Database className="h-4 w-4 text-primary shrink-0" />
                    <span className="font-mono text-sm font-medium truncate">{idx.uid}</span>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setDeleteIdx(idx)} className="text-muted-foreground hover:text-destructive h-7 w-7 p-0">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>Chave primária: <span className="font-mono">{idx.primaryKey || '—'}</span></div>
                  <div>Criado em: {idx.createdAt ? new Date(idx.createdAt).toLocaleDateString('pt-BR') : '—'}</div>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href={`/indexes/${encodeURIComponent(idx.uid)}`}>
                    Abrir índice <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteIdx} onOpenChange={(v) => !v && setDeleteIdx(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar índice {deleteIdx?.uid}?</AlertDialogTitle>
            <AlertDialogDescription>
              Todos os documentos e configurações deste índice serão removidos permanentemente.
            </AlertDialogDescription>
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

function CreateIndexDialog({ onDone }: { onDone: () => void }) {
  const [uid, setUid] = useState('')
  const [primaryKey, setPrimaryKey] = useState('')
  const [loading, setLoading] = useState(false)

  const onCreate = async () => {
    if (!/^[A-Za-z0-9_-]{1,400}$/.test(uid)) {
      toast.error('UID inválido. Use apenas A-Z, a-z, 0-9, _ ou -')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/indexes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, primaryKey: primaryKey || null }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) { toast.error(j?.error || 'Falha ao criar'); return }
      toast.success('Índice criado (processamento assíncrono)')
      onDone()
    } finally {
      setLoading(false)
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Novo Índice</DialogTitle>
        <DialogDescription>O Meilisearch criará o índice como uma tarefa assíncrona.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="i-uid">UID</Label>
          <Input id="i-uid" value={uid} onChange={(e) => setUid(e.target.value)} placeholder="produtos" className="font-mono" />
          <p className="text-xs text-muted-foreground">Somente letras, números, _ e - são permitidos.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="i-pk">Chave primária (opcional)</Label>
          <Input id="i-pk" value={primaryKey} onChange={(e) => setPrimaryKey(e.target.value)} placeholder="id" className="font-mono" />
        </div>
      </div>
      <DialogFooter>
        <Button onClick={onCreate} loading={loading} disabled={loading}>Criar</Button>
      </DialogFooter>
    </DialogContent>
  )
}
