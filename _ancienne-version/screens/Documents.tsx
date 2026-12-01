import { FileText, Search, Send, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { Badge, Button, Card, cn, Input, Select } from '../components/ui/primitives'
import { Modal } from '../components/ui/overlay'
import type { Doc, DocKind } from '../data/types'
import { fmtDate } from '../lib/format'
import { docStatusMeta } from '../lib/status'
import { useStore } from '../store/store'

const KINDS: DocKind[] = ['Bail', 'Mandat', 'Quittance', 'Attestation assurance', 'Compte-rendu de gestion', 'État des lieux', 'Devis', 'Facture']

export default function Documents() {
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const documents = useStore((s) => s.documents)
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const owners = useStore((s) => s.owners)
  const toast = useStore((s) => s.toast)
  const t = params.get('type')
  const kind = t === 'crg' ? 'Compte-rendu de gestion' : (t as DocKind | null) ?? ''
  const [q, setQ] = useState('')
  const [preview, setPreview] = useState<Doc | null>(null)
  const [sent, setSent] = useState<string[]>([])

  const list = useMemo(
    () =>
      documents
        .filter((d) => (!kind || d.kind === kind) && d.name.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 150),
    [documents, kind, q],
  )
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => [k, documents.filter((d) => d.kind === k).length])), [documents])
  const where = (d: Doc) => {
    const l = lots.find((x) => x.id === d.lotId)
    if (l) return `${buildings.find((b) => b.id === l.buildingId)?.name} · ${l.number}`
    const o = owners.find((x) => x.id === d.ownerId)
    return o?.name ?? '—'
  }

  return (
    <Page wide title="Documents" subtitle={`${documents.length} documents classés automatiquement · baux, mandats, quittances, comptes-rendus`}>
      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="space-y-0.5">
          <button onClick={() => setParams({}, { replace: true })} className={cn('flex h-8 w-full items-center justify-between rounded-md px-2.5 text-[13px]', !kind ? 'bg-surface font-medium shadow-sm ring-1 ring-line' : 'text-ink-2 hover:bg-sunken')}>
            Tous <span className="num text-[11.5px] text-ink-3">{documents.length}</span>
          </button>
          {KINDS.map((k) => (
            <button key={k} onClick={() => setParams({ type: k === 'Compte-rendu de gestion' ? 'crg' : k }, { replace: true })} className={cn('flex h-8 w-full items-center justify-between rounded-md px-2.5 text-left text-[13px]', kind === k ? 'bg-surface font-medium shadow-sm ring-1 ring-line' : 'text-ink-2 hover:bg-sunken')}>
              <span className="truncate">{k === 'Compte-rendu de gestion' ? 'Comptes-rendus' : k}</span>
              <span className="num text-[11.5px] text-ink-3">{counts[k]}</span>
            </button>
          ))}
        </div>
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="relative flex-1 sm:max-w-[320px]">
              <Search size={13.5} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-3" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un document…" className="pl-8" />
            </div>
            {kind === 'Compte-rendu de gestion' && (
              <Button variant="primary" icon={<Send size={13} />} className="ml-auto" onClick={() => (setSent(list.map((d) => d.id)), toast({ title: `${list.length} comptes-rendus envoyés (simulation)`, description: 'Disponibles aussi dans les espaces propriétaires.', tone: 'success' }))}>
                Envoyer les {list.length} comptes-rendus
              </Button>
            )}
          </div>
          <Card className="overflow-hidden">
            {list.map((d) => {
              const st = sent.includes(d.id) ? 'envoye' : d.status
              return (
                <button key={d.id} onClick={() => setPreview(d)} className="flex w-full items-center gap-3 border-b border-line px-4 py-2.5 text-left last:border-0 hover:bg-surface-2">
                  <span className="flex h-8 w-7 shrink-0 items-center justify-center rounded-[4px] border border-line bg-surface-2 text-[8.5px] font-semibold text-ink-3">PDF</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium">{d.name}</div>
                    <div className="truncate text-[11.5px] text-ink-3">{d.kind} · {where(d)} · {fmtDate(d.date)} · {d.size}</div>
                  </div>
                  <Badge tone={docStatusMeta[st].tone}>{docStatusMeta[st].label}</Badge>
                </button>
              )
            })}
          </Card>
        </div>
      </div>

      <Modal open={!!preview} onClose={() => setPreview(null)} width={560} title={preview?.name} subtitle={preview ? `${preview.kind} · ${fmtDate(preview.date, 'long')}` : ''} footer={<><Button variant="ghost" onClick={() => setPreview(null)}>Fermer</Button>{preview?.lotId && <Button onClick={() => (setPreview(null), nav(`/patrimoine/${preview.lotId}`))}>Ouvrir le bien</Button>}<Button variant="primary" onClick={() => (setPreview(null), toast({ title: 'Téléchargement (simulation)', description: preview?.name, tone: 'success' }))}>Télécharger</Button></>}>
        {preview && (
          <div className="bg-sunken px-6 py-6">
            <div className="mx-auto aspect-[1/1.3] max-w-[340px] bg-paper p-7 shadow-md ring-1 ring-black/5">
              <div className="flex items-center gap-2 text-[9px] text-[#77756f]"><FileText size={11} /> Maison Albane Immobilier</div>
              <div className="mt-6 font-display text-[18px] leading-tight text-[#18181b]">{preview.kind}</div>
              <div className="mt-1 text-[10px] text-[#55534e]">{where(preview)}</div>
              <div className="mt-5 space-y-1.5">
                {Array.from({ length: 11 }).map((_, i) => (
                  <div key={i} className="h-[5px] rounded bg-[#ece7dc]" style={{ width: `${60 + ((i * 37) % 40)}%` }} />
                ))}
              </div>
              <div className="mt-6 flex items-center gap-1.5 text-[9px] text-[#9a978f]"><Sparkles size={10} /> Aperçu de démonstration</div>
            </div>
          </div>
        )}
      </Modal>
    </Page>
  )
}
