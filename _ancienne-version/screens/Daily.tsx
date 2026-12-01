import { motion } from 'motion/react'
import { CalendarClock, Check, CheckCircle2, Circle, Send } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { Avatar, Badge, Button, Card, cn, KeyValue, SectionLabel } from '../components/ui/primitives'
import { Drawer } from '../components/ui/overlay'
import { AGENCY, TODAY } from '../data/seed'
import type { Operation, OperationKind } from '../data/types'
import { eur, fmtDate, relDays } from '../lib/format'
import { opKindMeta } from '../lib/status'
import { useStore } from '../store/store'

const COLS: { key: Operation['status']; label: string }[] = [
  { key: 'a_traiter', label: 'À traiter' },
  { key: 'en_cours', label: 'En cours' },
  { key: 'attente', label: 'En attente d’un tiers' },
  { key: 'termine', label: 'Terminé' },
]

export default function Daily() {
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const operations = useStore((s) => s.operations)
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const tenants = useStore((s) => s.tenants)
  const update = useStore((s) => s.updateOperation)
  const toggleStep = useStore((s) => s.toggleStep)
  const toast = useStore((s) => s.toast)
  const addEvent = useStore((s) => s.addEvent)
  const type = params.get('type') as OperationKind | null
  const [open, setOpen] = useState<string | null>(params.get('op'))
  const ops = operations.filter((o) => !type || o.kind === type)
  const op = operations.find((o) => o.id === open)
  const lotLabel = (id: string) => {
    const l = lots.find((x) => x.id === id)
    const b = buildings.find((x) => x.id === l?.buildingId)
    return `${b?.name} · ${l?.number}`
  }
  const hue = (name: string) => AGENCY.team.find((t) => t.name === name)?.hue ?? 200
  const kinds = [...new Set(operations.map((o) => o.kind))]

  return (
    <Page wide title="Gestion quotidienne" subtitle="Préavis, sinistres, travaux, assurances, renouvellements — tout au même endroit.">
      <div className="mb-5 flex flex-wrap gap-1.5">
        <Chip active={!type} onClick={() => setParams({}, { replace: true })}>Tout · {operations.length}</Chip>
        {kinds.map((k) => (
          <Chip key={k} active={type === k} onClick={() => setParams({ type: k }, { replace: true })}>
            {opKindMeta[k].label} · {operations.filter((o) => o.kind === k).length}
          </Chip>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLS.map((c) => {
          const items = ops.filter((o) => o.status === c.key)
          return (
            <div key={c.key} className="min-w-0">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[12.5px] font-medium text-ink-2">{c.label}</span>
                <span className="num text-[11.5px] text-ink-4">{items.length}</span>
              </div>
              <div className="min-h-[120px] space-y-2 rounded-xl bg-sunken/70 p-2">
                {items.map((o) => {
                  const done = o.steps?.filter((s) => s.done).length ?? 0
                  return (
                    <motion.button layout key={o.id} onClick={() => setOpen(o.id)} className="w-full text-left">
                      <Card className="p-3 transition hover:border-line-strong hover:shadow-md">
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone={opKindMeta[o.kind].tone}>{opKindMeta[o.kind].label}</Badge>
                          {o.priority === 'haute' && <span className="text-[11px] font-medium text-danger">Prioritaire</span>}
                        </div>
                        <div className="mt-2 text-[13px] leading-snug font-medium">{o.title}</div>
                        <div className="mt-0.5 truncate text-[12px] text-ink-3">{lotLabel(o.lotId)}</div>
                        {o.steps && (
                          <div className="mt-2.5 flex gap-1">
                            {o.steps.map((s, i) => (
                              <span key={i} className={cn('h-1 flex-1 rounded-full', s.done ? 'bg-accent' : 'bg-line')} />
                            ))}
                          </div>
                        )}
                        <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-ink-3">
                          <span className="flex items-center gap-1.5">
                            <Avatar name={o.assignee} hue={hue(o.assignee)} size={18} />
                            {o.steps ? `${done}/${o.steps.length}` : o.assignee.split(' ')[0]}
                          </span>
                          {o.due && <span className={cn('flex items-center gap-1', o.due < TODAY ? 'text-danger' : '')}><CalendarClock size={11} /> {relDays(o.due)}</span>}
                        </div>
                      </Card>
                    </motion.button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <Drawer open={!!op} onClose={() => (setOpen(null), params.get('op') && setParams({}, { replace: true }))} width={520} title={op?.title} subtitle={op ? `${opKindMeta[op.kind].label} · ${lotLabel(op.lotId)}` : ''}>
        {op && (
          <div className="space-y-5 p-5">
            <p className="text-[13px] leading-relaxed text-ink-2">{op.detail}</p>
            <div className="divide-y divide-line">
              <KeyValue label="Responsable" value={<span className="flex items-center gap-1.5"><Avatar name={op.assignee} hue={hue(op.assignee)} size={18} /> {op.assignee}</span>} />
              <KeyValue label="Ouvert le" value={fmtDate(op.date)} />
              {op.due && <KeyValue label="Échéance" value={`${fmtDate(op.due)} · ${relDays(op.due)}`} />}
              {op.amount && <KeyValue label="Montant" value={eur(op.amount)} mono />}
              {op.tenantId && <KeyValue label="Locataire" value={(() => { const t = tenants.find((x) => x.id === op.tenantId); return t ? `${t.firstName} ${t.lastName}` : '—' })()} />}
            </div>
            {op.steps && (
              <div>
                <SectionLabel>Étapes</SectionLabel>
                <div className="mt-2 space-y-1">
                  {op.steps.map((s, i) => (
                    <button key={i} onClick={() => toggleStep(op.id, i)} className="flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left text-[13px] hover:bg-sunken">
                      {s.done ? <CheckCircle2 size={16} className="text-accent" /> : <Circle size={16} className="text-ink-4" />}
                      <span className={s.done ? 'text-ink-3 line-through decoration-ink-4' : ''}>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <SectionLabel>Statut</SectionLabel>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {COLS.map((c) => (
                  <Chip key={c.key} active={op.status === c.key} onClick={() => update(op.id, { status: c.key })}>{c.label}</Chip>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line pt-4">
              {(op.kind === 'assurance' || op.kind === 'document') && (
                <Button variant="primary" icon={<Send size={13} />} onClick={() => (addEvent({ date: TODAY, lotId: op.lotId, tenantId: op.tenantId, kind: 'document', label: 'Demande de pièce envoyée au locataire', actor: 'Camille Rinaldi' }), update(op.id, { status: 'attente' }), toast({ title: 'Demande envoyée (simulation)', description: 'Rappel automatique dans 7 jours si aucune réponse.', tone: 'success' }))}>
                  Envoyer la demande
                </Button>
              )}
              <Button icon={<Check size={13} />} onClick={() => (update(op.id, { status: 'termine' }), toast({ title: 'Opération terminée', tone: 'success' }), setOpen(null))}>Marquer comme terminé</Button>
              <Button variant="ghost" onClick={() => nav(`/patrimoine/${op.lotId}`)}>Fiche du bien</Button>
            </div>
          </div>
        )}
      </Drawer>
    </Page>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={cn('h-7 rounded-full border px-3 text-[12px] transition', active ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink-2 hover:border-line-strong')}>
      {children}
    </button>
  )
}
