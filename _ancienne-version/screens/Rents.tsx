import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Banknote, Check, ChevronDown, FileText, Landmark, Mail, MoreHorizontal, Receipt, Search, Send, Sparkles, User } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { PaymentModal } from '../components/PaymentModal'
import { AnimatedNumber, StackBar } from '../components/ui/charts'
import { Avatar, Badge, Button, Card, cn, DemoNote, Field, Input, Segmented, Tabs, Textarea } from '../components/ui/primitives'
import { Drawer, MenuItem, Modal, Popover } from '../components/ui/overlay'
import { PERIOD, TODAY, daysBetween } from '../data/seed'
import type { Echeance, EcheanceStatus } from '../data/types'
import { daysLate, dueOf, paidOf, statusOf, totalOf } from '../lib/finance'
import { capitalize, eur, fmtDate, fmtDayMonth, monthLabel, pct } from '../lib/format'
import { useMetrics } from '../lib/selectors'
import { echeanceStatusMeta, relanceLevels } from '../lib/status'
import { useStore } from '../store/store'

type Filter = 'tous' | EcheanceStatus

export default function Rents() {
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const m = useMetrics()
  const echeances = useStore((s) => s.echeances)
  const tenants = useStore((s) => s.tenants)
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const relances = useStore((s) => s.relances)
  const openTenant = useStore((s) => s.openTenant)
  const toast = useStore((s) => s.toast)
  const addEvent = useStore((s) => s.addEvent)
  const filter = (params.get('filtre') as Filter) ?? 'tous'
  const [q, setQ] = useState('')
  const [payFor, setPayFor] = useState<string | null>(null)
  const [pickPay, setPickPay] = useState(false)
  const [relanceFor, setRelanceFor] = useState<string | null>(params.get('relance'))
  const [bank, setBank] = useState(false)

  useEffect(() => {
    if (params.get('encaisser')) setPickPay(true)
    const lt = params.get('locataire')
    if (lt) {
      const t = tenants.find((x) => x.id === lt)
      if (t) setQ(t.lastName)
    }
  }, [])

  const setFilter = (f: Filter) => {
    const p = new URLSearchParams(params)
    f === 'tous' ? p.delete('filtre') : p.set('filtre', f)
    setParams(p, { replace: true })
  }

  const rows = useMemo(() => {
    return m.cur
      .map((e) => {
        const t = tenants.find((x) => x.id === e.tenantId)!
        const l = lots.find((x) => x.id === e.lotId)!
        const b = buildings.find((x) => x.id === l.buildingId)!
        return { e, t, l, b, s: statusOf(e) }
      })
      .sort((a, b) => {
        const order = { retard: 0, partiel: 1, a_venir: 2, paye: 3 }
        return order[a.s] - order[b.s] || dueOf(b.e) - dueOf(a.e)
      })
  }, [m.cur, tenants, lots, buildings])

  const counts = useMemo(() => {
    const c: Record<string, number> = { tous: rows.length, paye: 0, partiel: 0, retard: 0, a_venir: 0 }
    rows.forEach((r) => c[r.s]++)
    return c
  }, [rows])

  const filtered = rows.filter((r) => (filter === 'tous' || r.s === filter) && (!q || `${r.t.firstName} ${r.t.lastName} ${r.b.name} ${r.l.number}`.toLowerCase().includes(q.toLowerCase())))

  // Dossiers d'impayés : par locataire, toutes échéances échues non soldées
  const late = useMemo(() => {
    const ids = [...new Set(echeances.filter((e) => e.due <= TODAY && statusOf(e) === 'retard').map((e) => e.tenantId))]
    return ids
      .map((id) => {
        const es = echeances.filter((e) => e.tenantId === id && e.due <= TODAY && dueOf(e) > 0)
        const t = tenants.find((x) => x.id === id)!
        const l = lots.find((x) => x.id === t.lotId)!
        const b = buildings.find((x) => x.id === l.buildingId)!
        const oldest = es.reduce((a, e) => (e.due < a ? e.due : a), TODAY)
        const level = Math.max(0, ...es.map((e) => e.relanceLevel))
        return { t, l, b, es, total: es.reduce((a, e) => a + dueOf(e), 0), days: daysBetween(oldest, TODAY), level }
      })
      .sort((a, b) => b.total - a.total)
  }, [echeances, tenants, lots, buildings])

  const remaining = m.called - m.collected

  return (
    <Page
      wide
      title="Loyers & impayés"
      subtitle={`Échéance d’${monthLabel(PERIOD)} · ${m.cur.length} appels de loyer · situation au ${fmtDate(TODAY, 'long')}`}
      actions={
        <>
          <Button icon={<Landmark size={14} />} onClick={() => setBank(true)}>
            Rapprochement bancaire
            <span className="num ml-0.5 rounded bg-accent-soft px-1 text-[11px] text-accent">3</span>
          </Button>
          <Button variant="primary" icon={<Receipt size={14} />} onClick={() => setPickPay(true)}>
            Encaisser un règlement
          </Button>
        </>
      }
    >
      {/* Synthèse */}
      <Card className="mb-5 p-5">
        <div className="grid gap-6 md:grid-cols-4">
          <Stat label="Appelé" value={m.called} />
          <Stat label="Encaissé" value={m.collected} sub={<span className="text-ok">{pct(m.collectionRate * 100)}</span>} />
          <Stat label="Reste à encaisser" value={remaining} sub={`${counts.partiel + counts.retard + counts.a_venir} échéances ouvertes`} />
          <Stat label="Impayés échus" value={m.unpaid} tone="danger" sub={`${late.length} dossiers · dont septembre`} />
        </div>
        <StackBar
          className="mt-5"
          height={6}
          segments={[
            { value: m.collected, color: 'var(--ok)' },
            { value: rows.filter((r) => r.s === 'partiel').reduce((a, r) => a + dueOf(r.e), 0), color: 'var(--warn)' },
            { value: rows.filter((r) => r.s === 'retard').reduce((a, r) => a + dueOf(r.e), 0), color: 'var(--danger)' },
            { value: rows.filter((r) => r.s === 'a_venir').reduce((a, r) => a + dueOf(r.e), 0), color: 'var(--line-strong)' },
          ]}
        />
      </Card>

      {/* Dossiers d'impayés */}
      {late.length > 0 && (
        <div className="mb-6">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold tracking-[-0.01em]">
              Dossiers d’impayés <span className="num ml-1 text-ink-3">{late.length}</span>
            </h2>
            <span className="flex items-center gap-1.5 text-[12px] text-ink-3">
              <Sparkles size={12} className="text-accent" /> Relances préparées par le moteur · rien n’est envoyé sans vous
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
            {late.map((d, i) => {
              const next = relanceLevels[Math.min(d.level, 2)]
              return (
                <motion.div key={d.t.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Card className={cn('flex h-full flex-col p-4', i === 0 && 'border-danger/25')}>
                    <div className="flex items-start gap-3">
                      <Avatar name={`${d.t.firstName} ${d.t.lastName}`} hue={d.t.hue} size={32} />
                      <div className="min-w-0 flex-1">
                        <button onClick={() => openTenant(d.t.id)} className="truncate text-[13px] font-medium hover:underline">
                          {d.t.civility} {d.t.firstName} {d.t.lastName}
                        </button>
                        <div className="truncate text-[11.5px] text-ink-3">{d.b.name} · {d.l.number}</div>
                      </div>
                      <div className="text-right">
                        <div className="num text-[16px] font-semibold text-danger">{eur(d.total)}</div>
                        <div className="text-[11px] text-ink-3">{d.es.length} échéance{d.es.length > 1 ? 's' : ''} · {d.days} j</div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-1">
                      {relanceLevels.map((r, k) => (
                        <div key={r.level} className="flex flex-1 flex-col gap-1">
                          <div className={cn('h-1 rounded-full', k < d.level ? 'bg-danger' : k === d.level ? 'bg-danger/30' : 'bg-line')} />
                          <span className={cn('truncate text-[10.5px]', k < d.level ? 'text-ink-2' : 'text-ink-4')}>{r.label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-auto flex items-center gap-2 pt-4">
                      <Button size="sm" variant="primary" className="flex-1" icon={<Send size={13} />} onClick={() => setRelanceFor(d.t.id)} disabled={d.level >= 3}>
                        {d.level >= 3 ? 'Toutes les relances envoyées' : next.label}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => openTenant(d.t.id)} className="w-8 px-0">
                        <User size={13} />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tableau des échéances */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-2">
          <Tabs<Filter>
            className="border-0"
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: 'tous', label: 'Toutes', count: counts.tous },
              { value: 'retard', label: 'En retard', count: counts.retard },
              { value: 'partiel', label: 'Partielles', count: counts.partiel },
              { value: 'paye', label: 'Payées', count: counts.paye },
              { value: 'a_venir', label: 'À venir', count: counts.a_venir },
            ]}
          />
          <div className="relative w-full pb-2 sm:w-[240px] sm:pb-0">
            <Search size={13} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-3 sm:top-1/2" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Locataire, immeuble…" className="h-7 pl-8 text-[12.5px]" />
          </div>
        </div>
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[920px] text-[13px]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left text-[11.5px] text-ink-3">
                <th className="h-8 pl-4 font-medium">Locataire</th>
                <th className="font-medium">Bien</th>
                <th className="font-medium">Exigible</th>
                <th className="text-right font-medium">Appelé</th>
                <th className="text-right font-medium">Réglé</th>
                <th className="text-right font-medium">Reste dû</th>
                <th className="pl-4 font-medium">Statut</th>
                <th className="font-medium">Relance</th>
                <th className="w-12 pr-3" />
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filtered.map(({ e, t, l, b, s }) => (
                  <motion.tr key={e.id} layout="position" className="group border-b border-line last:border-0 hover:bg-surface-2">
                    <td className="py-2 pl-4">
                      <button onClick={() => openTenant(t.id)} className="flex items-center gap-2.5 text-left">
                        <Avatar name={`${t.firstName} ${t.lastName}`} hue={t.hue} size={24} />
                        <span className="font-medium hover:underline">{t.firstName} {t.lastName}</span>
                      </button>
                    </td>
                    <td>
                      <button onClick={() => nav(`/patrimoine/${l.id}`)} className="text-ink-2 hover:text-ink hover:underline">
                        {b.name} · {l.number}
                      </button>
                    </td>
                    <td className="num text-ink-2">
                      {fmtDayMonth(e.due)}
                      {s === 'retard' && <span className="ml-1.5 text-[11.5px] text-danger">+{daysLate(e)} j</span>}
                    </td>
                    <td className="num text-right text-ink-2">{eur(totalOf(e), true)}</td>
                    <td className="num text-right">
                      <motion.span key={paidOf(e)} initial={{ color: 'var(--ok)' }} animate={{ color: 'var(--ink)' }} transition={{ duration: 1.5 }}>
                        {eur(paidOf(e), true)}
                      </motion.span>
                    </td>
                    <td className={cn('num text-right', dueOf(e) > 0 ? (s === 'a_venir' ? 'text-ink-3' : 'font-medium text-danger') : 'text-ink-4')}>{dueOf(e) > 0 ? eur(dueOf(e), true) : '—'}</td>
                    <td className="pl-4">
                      <Badge tone={echeanceStatusMeta[s].tone} dot>{echeanceStatusMeta[s].label}</Badge>
                    </td>
                    <td className="text-[12px] text-ink-3">{e.relanceLevel ? relanceLevels[e.relanceLevel - 1].label : '—'}</td>
                    <td className="pr-3 text-right">
                      <Popover
                        align="right"
                        width={220}
                        trigger={({ toggle }) => (
                          <button onClick={toggle} className="flex h-7 w-7 items-center justify-center rounded-md text-ink-3 opacity-60 group-hover:opacity-100 hover:bg-sunken hover:text-ink">
                            <MoreHorizontal size={15} />
                          </button>
                        )}
                      >
                        {(close) => (
                          <>
                            {dueOf(e) > 0 && <MenuItem icon={<Banknote size={14} />} onClick={() => (close(), setPayFor(e.id))}>Encaisser un règlement</MenuItem>}
                            {(s === 'retard' || s === 'partiel') && <MenuItem icon={<Send size={14} />} onClick={() => (close(), setRelanceFor(t.id))}>Préparer une relance</MenuItem>}
                            {s === 'paye' && <MenuItem icon={<FileText size={14} />} onClick={() => (close(), addEvent({ date: TODAY, lotId: l.id, tenantId: t.id, kind: 'document', label: 'Quittance renvoyée au locataire', actor: 'Camille Rinaldi' }), toast({ title: 'Quittance renvoyée', description: `${t.email}`, tone: 'success' }))}>Renvoyer la quittance</MenuItem>}
                            <MenuItem icon={<User size={14} />} onClick={() => (close(), openTenant(t.id))}>Fiche locataire</MenuItem>
                          </>
                        )}
                      </Popover>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </Card>

      <PaymentModal echeanceId={payFor} onClose={() => setPayFor(null)} />
      <PickPayment open={pickPay} onClose={() => setPickPay(false)} rows={rows.filter((r) => dueOf(r.e) > 0)} onPick={(id) => (setPickPay(false), setPayFor(id))} />
      <RelanceComposer tenantId={relanceFor} onClose={() => (setRelanceFor(null), params.get('relance') && setParams({}, { replace: true }))} />
      <BankReco open={bank} onClose={() => setBank(false)} rows={rows} />
      {relances.length === -1 && null}
    </Page>
  )
}

function Stat({ label, value, sub, tone }: { label: string; value: number; sub?: React.ReactNode; tone?: 'danger' }) {
  return (
    <div>
      <div className="text-[12px] text-ink-3">{label}</div>
      <AnimatedNumber value={value} format={(n) => eur(n)} className={cn('mt-1 block text-[22px] font-semibold tracking-[-0.025em]', tone === 'danger' ? 'text-danger' : 'text-ink')} />
      {sub && <div className="mt-0.5 text-[12px] text-ink-3">{sub}</div>}
    </div>
  )
}

type Row = { e: Echeance; t: { id: string; firstName: string; lastName: string; hue: number }; l: { number: string }; b: { name: string }; s: EcheanceStatus }

function PickPayment({ open, onClose, rows, onPick }: { open: boolean; onClose: () => void; rows: Row[]; onPick: (id: string) => void }) {
  const [q, setQ] = useState('')
  const list = rows.filter((r) => `${r.t.firstName} ${r.t.lastName} ${r.b.name}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <Modal open={open} onClose={onClose} title="Encaisser un règlement" subtitle="Choisissez l’échéance concernée" width={520}>
      <div className="px-5 pb-2">
        <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un locataire ou un immeuble…" />
      </div>
      <div className="max-h-[360px] overflow-y-auto px-3 pb-3">
        {list.map((r) => (
          <button key={r.e.id} onClick={() => onPick(r.e.id)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-sunken">
            <Avatar name={`${r.t.firstName} ${r.t.lastName}`} hue={r.t.hue} size={26} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">{r.t.firstName} {r.t.lastName}</div>
              <div className="truncate text-[11.5px] text-ink-3">{r.b.name} · {r.l.number}</div>
            </div>
            <Badge tone={echeanceStatusMeta[r.s].tone}>{echeanceStatusMeta[r.s].label}</Badge>
            <span className="num w-24 text-right text-[13px] font-medium">{eur(dueOf(r.e), true)}</span>
          </button>
        ))}
      </div>
    </Modal>
  )
}

function RelanceComposer({ tenantId, onClose }: { tenantId: string | null; onClose: () => void }) {
  const t = useStore((s) => s.tenants.find((x) => x.id === tenantId))
  const lot = useStore((s) => s.lots.find((l) => l.id === t?.lotId))
  const b = useStore((s) => s.buildings.find((x) => x.id === lot?.buildingId))
  const echeances = useStore((s) => s.echeances)
  const allRelances = useStore((s) => s.relances)
  const relances = allRelances.filter((r) => r.tenantId === tenantId)
  const sendRelance = useStore((s) => s.sendRelance)
  const toast = useStore((s) => s.toast)
  const es = echeances.filter((e) => e.tenantId === tenantId && e.due <= TODAY && dueOf(e) > 0).sort((a, b) => a.period.localeCompare(b.period))
  const total = es.reduce((a, e) => a + dueOf(e), 0)
  const current = Math.max(0, ...es.map((e) => e.relanceLevel))
  const [level, setLevel] = useState(1)
  const [channel, setChannel] = useState<'E-mail' | 'Courrier'>('E-mail')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)

  const template = (lvl: number) => {
    if (!t || !b || !lot) return { s: '', b: '' }
    const name = `${t.civility} ${t.lastName}`
    const lines = es.map((e) => `• ${capitalize(monthLabel(e.period))} : ${eur(dueOf(e), true)}`).join('\n')
    const intro = {
      1: `Sauf erreur de notre part, nous n’avons pas encore reçu le règlement des sommes suivantes :`,
      2: `Malgré notre précédent rappel, les sommes suivantes restent impayées à ce jour :`,
      3: `[Modèle de mise en demeure — rédaction à valider par un professionnel du droit] Nous vous mettons en demeure de régler les sommes suivantes :`,
    }[lvl]
    const close = {
      1: `Il s’agit peut-être d’un simple oubli. Nous vous remercions de bien vouloir procéder au règlement dans les meilleurs délais, ou de nous contacter si vous rencontrez une difficulté.`,
      2: `Nous vous remercions de régulariser votre situation sous 8 jours. Nous restons à votre disposition pour convenir, le cas échéant, d’un échéancier.`,
      3: `À défaut de règlement dans le délai indiqué, le bailleur se réserve la possibilité d’engager les démarches prévues au contrat.`,
    }[lvl]
    return {
      s: `${relanceLevels[lvl - 1].label} — ${b.name}, lot ${lot.number}`,
      b: `${name === `${t.civility} ${t.lastName}` ? (t.civility === 'Mme' ? 'Madame' : 'Monsieur') : ''} ${t.lastName},\n\n${intro}\n\n${lines}\n\nTotal dû : ${eur(total, true)}\n\n${close}\n\nBien cordialement,\nCamille Rinaldi\nMaison Albane — gestion locative`,
    }
  }

  useEffect(() => {
    if (!tenantId) return
    const lvl = Math.min(3, current + 1)
    setLevel(lvl)
    setChannel(relanceLevels[lvl - 1].channel)
    const tp = template(lvl)
    setSubject(tp.s)
    setBody(tp.b)
    setSending(false)
  }, [tenantId])

  const pickLevel = (lvl: number) => {
    setLevel(lvl)
    setChannel(relanceLevels[lvl - 1].channel)
    const tp = template(lvl)
    setSubject(tp.s)
    setBody(tp.b)
  }

  const send = () => {
    if (!t) return
    setSending(true)
    setTimeout(() => {
      sendRelance({ tenantId: t.id, level, date: TODAY, subject: relanceLevels[level - 1].label, amount: total, channel })
      toast({ title: `${relanceLevels[level - 1].label} envoyée (simulation)`, description: `${t.firstName} ${t.lastName} · ${eur(total, true)} · enregistrée dans l’historique`, tone: 'success' })
      onClose()
    }, 900)
  }

  return (
    <Drawer open={!!t} onClose={onClose} width={620} title={t ? `Relance · ${t.civility} ${t.firstName} ${t.lastName}` : ''} subtitle={b && lot ? `${b.name} · Lot ${lot.number} · ${eur(total, true)} dû` : ''}>
      {t && (
        <div className="space-y-5 p-5">
          <div>
            <div className="mb-2 text-[12px] font-medium text-ink-2">Niveau de relance</div>
            <div className="grid grid-cols-3 gap-2">
              {relanceLevels.map((r) => {
                const sent = r.level <= current
                return (
                  <button key={r.level} disabled={sent} onClick={() => pickLevel(r.level)} className={cn('rounded-lg border p-2.5 text-left transition', level === r.level ? 'border-ink bg-surface shadow-sm ring-1 ring-ink' : 'border-line hover:border-line-strong', sent && 'cursor-default opacity-50')}>
                    <div className="flex items-center justify-between">
                      <span className="text-[12.5px] font-medium">{r.label}</span>
                      {sent && <Check size={12} className="text-ok" />}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-3">{sent ? 'Déjà envoyée' : `Suggérée à ${r.delay} · ${r.channel.toLowerCase()}`}</div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-line">
            <div className="flex items-center justify-between bg-surface-2 px-3 py-1.5 text-[11.5px] text-ink-3">
              <span>Récapitulatif des sommes dues</span>
              <span>Vérifié avec le compte locataire</span>
            </div>
            {es.map((e) => (
              <div key={e.id} className="flex items-center justify-between border-t border-line px-3 py-1.5 text-[12.5px]">
                <span>{capitalize(monthLabel(e.period))} <span className="text-ink-3">· exigible le {fmtDate(e.due)}</span></span>
                <span className="num">{eur(dueOf(e), true)}</span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-line-strong px-3 py-2 text-[13px] font-semibold">
              <span>Total</span>
              <span className="num text-danger">{eur(total, true)}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-ink-2">Message</span>
              <Segmented<'E-mail' | 'Courrier'> size="sm" value={channel} onChange={setChannel} options={[{ value: 'E-mail', label: 'E-mail', icon: <Mail size={12} /> }, { value: 'Courrier', label: 'Courrier', icon: <FileText size={12} /> }]} />
            </div>
            <Field label="Objet">
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
            </Field>
            <Field label={`Destinataire : ${channel === 'E-mail' ? t.email : 'adresse du lot, par courrier'}`}>
              <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[260px] font-sans text-[12.5px]" />
            </Field>
          </div>

          {relances.length > 0 && (
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-ink-2">Historique</div>
              {relances.map((r) => (
                <div key={r.id} className="flex items-center justify-between border-b border-line py-1.5 text-[12.5px] last:border-0">
                  <span>{r.subject}</span>
                  <span className="text-ink-3">{fmtDate(r.date)} · {r.channel} · {eur(r.amount)}</span>
                </div>
              ))}
            </div>
          )}

          <DemoNote>Les niveaux, délais et formulations de relance sont des exemples paramétrables. Ils devront être validés au regard du droit monégasque applicable. Aucun envoi n’a lieu dans cette démo.</DemoNote>

          <div className="sticky bottom-0 -mx-5 -mb-5 flex items-center justify-end gap-2 border-t border-line bg-surface px-5 py-3">
            <Button variant="ghost" onClick={onClose}>Annuler</Button>
            <Button variant="primary" icon={<Send size={13} />} loading={sending} onClick={send}>
              Envoyer la relance
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  )
}

function BankReco({ open, onClose, rows }: { open: boolean; onClose: () => void; rows: Row[] }) {
  const record = useStore((s) => s.recordPayment)
  const toast = useStore((s) => s.toast)
  const partials = rows.filter((r) => r.s === 'partiel').slice(0, 2)
  const [done, setDone] = useState<string[]>([])
  const lines = [
    ...partials.map((r, i) => ({ id: `b${i}`, date: '2026-10-15', label: `VIR SEPA ${r.t.lastName.toUpperCase()} ${r.t.firstName.toUpperCase()} LOYER OCT`, amount: dueOf(r.e), match: r })),
    { id: 'b9', date: '2026-10-14', label: 'VIR SEPA SCI DEMO REF 77812', amount: 1200, match: null as Row | null },
  ]
  const validate = (id: string, r: Row) => {
    record(r.e.id, { amount: dueOf(r.e), date: '2026-10-15', mode: 'Virement' })
    setDone((d) => [...d, id])
    toast({ title: 'Règlement rapproché', description: `${r.t.firstName} ${r.t.lastName} · échéance soldée, quittance générée.`, tone: 'success' })
  }
  return (
    <Drawer open={open} onClose={onClose} width={600} title="Rapprochement bancaire" subtitle="Relevé du compte mandant au 15 octobre · 3 opérations non rapprochées">
      <div className="space-y-3 p-5">
        {lines.map((l) => {
          const ok = done.includes(l.id)
          return (
            <motion.div key={l.id} layout className={cn('rounded-xl border p-3.5 transition', ok ? 'border-ok/30 bg-ok-soft/40' : 'border-line')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-mono text-[11.5px] text-ink-2">{l.label}</div>
                  <div className="text-[11.5px] text-ink-3">{fmtDate(l.date)}</div>
                </div>
                <div className="num text-[14px] font-semibold text-ok">+{eur(l.amount, true)}</div>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                {l.match ? (
                  <>
                    <Sparkles size={13} className="text-accent" />
                    <span className="flex-1 text-[12.5px]">
                      Correspond à <b className="font-medium">{l.match.t.firstName} {l.match.t.lastName}</b> · solde d’octobre ({l.match.b.name} {l.match.l.number})
                      <span className="ml-1.5 text-[11px] text-ink-3">confiance 98 %</span>
                    </span>
                    {ok ? (
                      <Badge tone="ok" dot>Rapproché</Badge>
                    ) : (
                      <Button size="sm" variant="primary" onClick={() => validate(l.id, l.match!)}>Valider</Button>
                    )}
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-[12.5px] text-ink-3">Aucune échéance correspondante — à affecter manuellement</span>
                    <Button size="sm" iconRight={<ChevronDown size={12} />} onClick={() => toast({ title: 'Affectation manuelle', description: 'Dans le produit final : recherche d’un compte locataire ou propriétaire.', tone: 'default' })}>Affecter</Button>
                  </>
                )}
              </div>
            </motion.div>
          )
        })}
        <div className="flex items-center gap-2 pt-1 text-[12px] text-ink-3">
          <ArrowRight size={12} /> Les règles de rapprochement (référence, montant, émetteur) sont déterministes et auditables.
        </div>
      </div>
    </Drawer>
  )
}
