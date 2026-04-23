'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, Trash2, KeyRound, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { CopyButton } from '@/components/app/copy-button'
import { EmptyState } from '@/components/app/empty-state'

const ACTION_GROUPS: { group: string; actions: { value: string; label: string }[] }[] = [
  { group: 'Busca', actions: [
    { value: 'search', label: 'Buscar documentos' },
  ]},
  { group: 'Documentos', actions: [
    { value: 'documents.add', label: 'Adicionar/Atualizar' },
    { value: 'documents.get', label: 'Ler documentos' },
    { value: 'documents.delete', label: 'Deletar documentos' },
    { value: 'documents.*', label: 'Todas as ações de documentos' },
  ]},
  { group: 'Índices', actions: [
    { value: 'indexes.create', label: 'Criar índices' },
    { value: 'indexes.get', label: 'Listar/ler índices' },
    { value: 'indexes.update', label: 'Atualizar índices' },
    { value: 'indexes.delete', label: 'Deletar índices' },
    { value: 'indexes.*', label: 'Todas as ações de índice' },
  ]},
  { group: 'Configurações', actions: [
    { value: 'settings.get', label: 'Ler configurações' },
    { value: 'settings.update', label: 'Atualizar configurações' },
    { value: 'settings.*', label: 'Todas as ações de settings' },
  ]},
  { group: 'Tarefas', actions: [
    { value: 'tasks.get', label: 'Ler tarefas' },
    { value: 'tasks.*', label: 'Todas as ações de tarefas' },
  ]},
  { group: 'Estatísticas', actions: [
    { value: 'stats.get', label: 'Ler estatísticas' },
  ]},
]

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function KeysClient() {
  const { data, error, isLoading, mutate } = useSWR('/api/keys?limit=200', fetcher)
  const [createOpen, setCreateOpen] = useState(false)
  const [viewKey, setViewKey] = useState<any>(null)
  const [deleteKey, setDeleteKey] = useState<any>(null)

  const keys: any[] = data?.results ?? []

  const confirmDelete = async () => {
    if (!deleteKey) return
    const res = await fetch(`/api/keys/${encodeURIComponent(deleteKey.uid)}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Chave deletada')
      mutate()
    } else {
      const j = await res.json().catch(() => ({}))
      toast.error(j?.error || 'Falha ao deletar')
    }
    setDeleteKey(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1.5" /> Nova API Key
            </Button>
          </DialogTrigger>
          <CreateKeyDialog onDone={() => { setCreateOpen(false); mutate() }} />
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : error ? (
        <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">Erro ao carregar chaves.</CardContent></Card>
      ) : keys.length === 0 ? (
        <EmptyState
          icon={KeyRound}
          title="Nenhuma API Key criada"
          description="Crie sua primeira chave para permitir que aplicações consumam o Meilisearch."
        />
      ) : (
        <div className="grid gap-3">
          {keys.map((k) => (
            <Card key={k.uid} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <KeyRound className="h-4 w-4 text-primary shrink-0" />
                      <span className="font-medium">{k.name || <span className="text-muted-foreground italic">(sem nome)</span>}</span>
                      {k.expiresAt && new Date(k.expiresAt) < new Date() && (
                        <Badge variant="destructive">Expirada</Badge>
                      )}
                    </div>
                    {k.description && <p className="text-sm text-muted-foreground">{k.description}</p>}
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="font-mono text-xs bg-muted px-2 py-1 rounded break-all max-w-full">{k.key}</code>
                      <CopyButton value={k.key} />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
                      <span>Ações: <span className="font-mono">{(k.actions ?? []).join(', ') || '—'}</span></span>
                      <span>•</span>
                      <span>Índices: <span className="font-mono">{(k.indexes ?? []).join(', ') || '—'}</span></span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => setViewKey(k)}>
                      <Eye className="h-3.5 w-3.5 mr-1.5" /> Detalhes
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setDeleteKey(k)} className="text-destructive hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!viewKey} onOpenChange={(v) => !v && setViewKey(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Detalhes da API Key</DialogTitle></DialogHeader>
          {viewKey && (
            <div className="space-y-1 text-sm">
              <DetailRow label="Nome" value={viewKey.name || '—'} />
              <DetailRow label="Descrição" value={viewKey.description || '—'} />
              <DetailRow label="UID" mono value={viewKey.uid} />
              <DetailRow label="Key" mono value={viewKey.key} copyable />
              <DetailRow label="Ações" mono value={(viewKey.actions ?? []).join(', ') || '—'} />
              <DetailRow label="Índices" mono value={(viewKey.indexes ?? []).join(', ') || '—'} />
              <DetailRow label="Criada em" value={viewKey.createdAt ? new Date(viewKey.createdAt).toLocaleString('pt-BR') : '—'} />
              <DetailRow label="Expira em" value={viewKey.expiresAt ? new Date(viewKey.expiresAt).toLocaleString('pt-BR') : 'Nunca'} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteKey} onOpenChange={(v) => !v && setDeleteKey(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar API Key?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Aplicações que usam esta chave perderão acesso.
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

function DetailRow({ label, value, mono, copyable }: { label: string; value: string; mono?: boolean; copyable?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-1.5 items-start">
      <span className="text-muted-foreground">{label}</span>
      <div className="col-span-2 flex items-center gap-2 break-all">
        <span className={mono ? 'font-mono text-xs' : ''}>{value}</span>
        {copyable && value && value !== '—' && <CopyButton value={value} />}
      </div>
    </div>
  )
}

function CreateKeyDialog({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [indexes, setIndexes] = useState('*')
  const [actions, setActions] = useState<string[]>(['search'])
  const [expiresAt, setExpiresAt] = useState('')
  const [loading, setLoading] = useState(false)

  const toggleAction = (a: string) => {
    setActions((curr) => curr.includes(a) ? curr.filter((x) => x !== a) : [...curr, a])
  }

  const onCreate = async () => {
    if (!actions.length) { toast.error('Selecione ao menos uma ação'); return }
    const idx = indexes.split(',').map((s) => s.trim()).filter(Boolean)
    if (!idx.length) { toast.error('Informe ao menos um índice (use * para todos)'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || null,
          description: description || null,
          actions,
          indexes: idx,
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) { toast.error(j?.error || 'Falha ao criar'); return }
      toast.success('Chave criada com sucesso')
      onDone()
    } finally {
      setLoading(false)
    }
  }

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Nova API Key</DialogTitle>
        <DialogDescription>Configure permissões granulares para a aplicação consumidora.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="k-name">Nome</Label>
            <Input id="k-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: App Vendas (search)" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="k-expires">Expira em (opcional)</Label>
            <Input id="k-expires" type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="k-desc">Descrição (opcional)</Label>
          <Textarea id="k-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="k-indexes">Índices (separados por vírgula, use * para todos)</Label>
          <Input id="k-indexes" value={indexes} onChange={(e) => setIndexes(e.target.value)} placeholder="*" className="font-mono" />
        </div>
        <div className="space-y-2">
          <Label>Permissões</Label>
          <div className="space-y-3 max-h-72 overflow-y-auto rounded-md p-3 bg-muted/30">
            {ACTION_GROUPS.map((grp) => (
              <div key={grp.group}>
                <div className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">{grp.group}</div>
                <div className="space-y-1.5">
                  {grp.actions.map((a) => (
                    <label key={a.value} className="flex items-center gap-2 text-sm cursor-pointer">
                      <Checkbox checked={actions.includes(a.value)} onCheckedChange={() => toggleAction(a.value)} />
                      <span><code className="font-mono text-xs">{a.value}</code> <span className="text-muted-foreground">— {a.label}</span></span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button onClick={onCreate} loading={loading} disabled={loading}>Criar Chave</Button>
      </DialogFooter>
    </DialogContent>
  )
}
