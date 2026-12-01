import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Bell, Building2, ChevronDown, ChevronRight, FileText, Home, PieChart, Wrench, Download, CheckCircle2, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FloorPlan, Logo, Wordmark } from '../components/ui/illustrations'
import { Avatar, cn, Select } from '../components/ui/primitives'
import { AGENCY, PERIOD } from '../data/seed'
import { ownerStatement, paidOf, r2 } from '../lib/finance'
import { capitalize, eur, fmtDate, monthLabel } from '../lib/format'
import { useStatementInput } from '../lib/selectors'
import { useStore } from '../store/store'

type Tab = 'accueil' | 'biens' | 'finances' | 'documents'

export default function OwnerPortal() {
  const { ownerId = 'o1' } = useParams()
  const nav = useNavigate()
  const owners = useStore((s) => s.owners)
  const owner = owners.find((o) => o.id === ownerId) ?? owners[0]
  return (
    <div className="relative min-h-full overflow-hidden bg-[#070b18]">
      {/* Décor de marque (desktop) */}
      <div className="absolute inset-0 hidden opacity-75 md:block" style={{ backgroundImage: 'url(./brand/locmate-cinematic.jpg)', backgroundSize: 'auto 150%', backgroundPosition: '0% 42%', backgroundRepeat: 'no-repeat' }} />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-[#070b18] via-[#070b18]/80 to-[#070b18]/20 md:block" />

      <div className="relative mx-auto flex min-h-full max-w-[1200px] items-center justify-center gap-16 md:px-10 md:py-10">
        <div className="hidden max-w-[380px] text-white lg:block">
          <button onClick={() => nav(-1)} className="mb-10 flex items-center gap-1.5 text-[12.5px] text-white/60 hover:text-white">
            <ArrowLeft size={14} /> Retour au back-office
          </button>
          <div className="flex items-center gap-2.5">
            <Logo size={30} />
            <span className="text-[18px] font-semibold tracking-[-0.02em]">LocMate</span>
          </div>
          <h1 className="mt-6 font-display text-[44px] leading-[1.02]">L’espace propriétaire.</h1>
          <p className="mt-4 text-[14.5px] leading-relaxed text-white/70">
            Vos biens, vos loyers, vos reversements et vos documents — clairs, à jour, accessibles partout. Aux couleurs de votre agence.
          </p>
          <div className="mt-8 space-y-2.5 text-[13px] text-white/75">
            {['Montants expliqués ligne par ligne', 'Notifications à chaque virement', 'Comptes-rendus et quittances en un geste', 'Interventions suivies en temps réel'].map((t) => (
              <div key={t} className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#8eaaff]" /> {t}</div>
            ))}
          </div>
          <div className="mt-10 w-64">
            <div className="mb-1.5 text-[11.5px] text-white/50">Voir l’espace de</div>
            <Select value={owner.id} onChange={(e) => nav(`/portail/${e.target.value}`, { replace: true })} className="border-white/15 bg-white/10 text-white">
              {owners.filter((o) => o.portal).map((o) => (
                <option key={o.id} value={o.id} className="text-ink">{o.name}</option>
              ))}
            </Select>
          </div>
        </div>

        {/* Téléphone */}
        <div className="relative w-full md:w-[390px]">
          <div className="relative overflow-hidden bg-bg md:h-[820px] md:rounded-[54px] md:border-[10px] md:border-[#11141c] md:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_40px_120px_-20px_rgba(40,80,220,0.45)]">
            <div className="absolute top-2.5 left-1/2 z-30 hidden h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-[#11141c] md:block" />
            <PortalApp ownerId={owner.id} key={owner.id} />
          </div>
        </div>
      </div>
    </div>
  )
}

function PortalApp({ ownerId }: { ownerId: string }) {
  const [tab, setTab] = useState<Tab>('accueil')
  const owner = useStore((s) => s.owners.find((o) => o.id === ownerId))!
  const nav = useNavigate()
  return (
    <div className="flex h-full min-h-[100dvh] flex-col md:min-h-0">
      <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-2 md:pt-12">
        <button onClick={() => nav(-1)} className="flex items-center gap-2 md:pointer-events-none">
          <Logo size={24} />
          <span className="leading-tight">
            <Wordmark className="block text-[13px]" />
            <span className="block text-[10.5px] text-ink-3">{AGENCY.name}</span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-surface ring-1 ring-line">
            <Bell size={14} />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          <Avatar name={owner.name} hue={owner.hue} size={32} square={owner.kind === 'societe'} />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-28">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {tab === 'accueil' && <HomeTab ownerId={ownerId} onTab={setTab} />}
            {tab === 'biens' && <LotsTab ownerId={ownerId} />}
            {tab === 'finances' && <FinanceTab ownerId={ownerId} />}
            {tab === 'documents' && <DocsTab ownerId={ownerId} />}
          </motion.div>
        </AnimatePresence>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 md:absolute flex justify-around border-t border-line bg-surface/90 px-2 pt-2 pb-6 backdrop-blur-xl md:rounded-b-[44px]">
        {(
          [
            ['accueil', 'Accueil', <Home size={19} />],
            ['biens', 'Biens', <Building2 size={19} />],
            ['finances', 'Finances', <PieChart size={19} />],
            ['documents', 'Documents', <FileText size={19} />],
          ] as const
        ).map(([k, l, ic]) => (
          <button key={k} onClick={() => setTab(k)} className={cn('relative flex w-16 flex-col items-center gap-1 text-[10.5px] font-medium transition-colors', tab === k ? 'text-accent' : 'text-ink-3')}>
            {ic}
            {l}
            {tab === k && <motion.span layoutId="portal-tab" className="absolute -top-2 h-[2px] w-6 rounded-full bg-accent" />}
          </button>
        ))}
      </nav>
    </div>
  )
}

function useOwnerData(ownerId: string) {
  const input = useStatementInput()
  const lots = useStore((s) => s.lots)
  const rev = useStore((s) => s.reversements.find((r) => r.ownerId === ownerId))
  const mandate = useStore((s) => s.mandates.find((m) => m.ownerId === ownerId))!
  return useMemo(() => {
    const st = ownerStatement(input, ownerId, PERIOD)
    const history = ['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'].map((p) => {
      const s = ownerStatement(input, ownerId, p)
      return { period: p, s, net: r2(s.net - (p === PERIOD ? 0 : s.previousBalance + s.adjustmentsTotal)) }
    })
    return { st, history, ol: lots.filter((l) => l.ownerId === ownerId), rev, mandate }
  }, [input, ownerId, lots, rev, mandate])
}

function HomeTab({ ownerId, onTab }: { ownerId: string; onTab: (t: Tab) => void }) {
  const owner = useStore((s) => s.owners.find((o) => o.id === ownerId))!
  const buildings = useStore((s) => s.buildings)
  const { st, history, ol, rev, mandate } = useOwnerData(ownerId)
  const max = Math.max(...history.map((h) => h.net), 1)
  const occ = ol.filter((l) => l.status === 'loue' || l.status === 'preavis').length
  const first = owner.kind === 'societe' ? owner.representative?.split(' ')[0] : owner.firstName
  const statusLabel = rev?.status === 'vire' ? `Viré le ${mandate.reversementDay} octobre` : rev?.status === 'en_cours' ? 'Virement émis — arrivée sous 24 h' : `Virement prévu le ${mandate.reversementDay} octobre`
  return (
    <div>
      <div className="pt-3 pb-5">
        <div className="text-[13px] text-ink-3">Bonjour {first},</div>
        <div className="mt-0.5 text-[22px] font-semibold leading-tight tracking-[-0.02em]">Tout est en ordre ce mois-ci.</div>
      </div>
      <div className="relative overflow-hidden rounded-[22px] bg-[#0b1226] p-5 text-white shadow-lg">
        <div className="absolute -top-16 -right-10 h-48 w-48 rounded-full bg-[#3a62e0] opacity-40 blur-3xl" />
        <div className="relative">
          <div className="text-[12px] text-white/60">Votre reversement d’octobre</div>
          <div className="num mt-1 text-[34px] font-semibold tracking-[-0.03em]">{eur(st.net, true)}</div>
          <div className="mt-1 flex items-center gap-1.5 text-[12px] text-[#9db5ff]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#9db5ff]" /> {statusLabel}
          </div>
          <div className="mt-5 flex h-14 items-end gap-1.5">
            {history.map((h, i) => (
              <div key={h.period} className="flex flex-1 flex-col items-center gap-1">
                <motion.div className={cn('w-full rounded-[4px]', i === history.length - 1 ? 'bg-[#9db5ff]' : 'bg-white/20')} initial={{ height: 0 }} animate={{ height: `${(h.net / max) * 44}px` }} transition={{ delay: i * 0.05, duration: 0.6 }} />
                <span className="text-[9.5px] text-white/50">{monthLabel(h.period, true).split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button onClick={() => onTab('finances')} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-left">
        <span>
          <span className="block text-[13px] font-medium">Comment est calculé ce montant ?</span>
          <span className="block text-[12px] text-ink-3">Loyers {eur(st.rentCollected)} · honoraires {eur(st.commission)} · frais {eur(st.fees + st.expenses)}</span>
        </span>
        <ChevronRight size={16} className="text-ink-3" />
      </button>

      <div className="mt-6 mb-2.5 flex items-center justify-between">
        <span className="text-[15px] font-semibold tracking-[-0.01em]">Vos biens</span>
        <button onClick={() => onTab('biens')} className="text-[12.5px] text-accent">{occ}/{ol.length} loués</button>
      </div>
      <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1">
        {ol.map((l) => {
          const b = buildings.find((x) => x.id === l.buildingId)!
          return (
            <div key={l.id} className="w-[200px] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="bg-surface-2 px-5 pt-4 pb-2">
                <FloorPlan seed={l.seed} rooms={l.rooms} labels={false} />
              </div>
              <div className="p-3">
                <div className="truncate text-[13px] font-medium">{b.name} · {l.number}</div>
                <div className="text-[11.5px] text-ink-3">{l.type} · {l.surface} m²</div>
                <div className={cn('mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium', l.status === 'loue' ? 'text-ok' : l.status === 'preavis' ? 'text-warn' : 'text-ink-3')}>
                  <span className={cn('h-1.5 w-1.5 rounded-full', l.status === 'loue' ? 'bg-ok' : l.status === 'preavis' ? 'bg-warn' : 'bg-ink-4')} />
                  {l.status === 'loue' ? 'Loué' : l.status === 'preavis' ? 'Départ annoncé' : l.status === 'vacant' ? 'En recherche de locataire' : l.status === 'travaux' ? 'Travaux en cours' : 'Signature en cours'}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 mb-2.5 text-[15px] font-semibold tracking-[-0.01em]">Actualités</div>
      <div className="space-y-2">
        {[
          { icon: <CheckCircle2 size={15} />, tone: 'text-ok bg-ok-soft', title: 'Loyers d’octobre encaissés', sub: `${eur(st.rentCollected)} reçus sur vos biens`, date: '2 oct.' },
          ...(st.expenses > 0 ? [{ icon: <Wrench size={15} />, tone: 'text-info bg-info-soft', title: 'Intervention réalisée', sub: `${st.lines.flatMap((l) => l.expenses).map((x) => x.label).join(', ')} · ${eur(st.expenses)}`, date: '6 oct.' }] : []),
          { icon: <FileText size={15} />, tone: 'text-accent bg-accent-soft', title: 'Compte-rendu du 3e trimestre disponible', sub: 'Synthèse de gestion juillet → septembre', date: '5 oct.' },
          { icon: <Sparkles size={15} />, tone: 'text-brass bg-brass-soft', title: 'Votre gestionnaire', sub: `Hugo Fabre · répond en moyenne sous 2 h`, date: '' },
        ].map((n, i) => (
          <div key={i} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5">
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', n.tone)}>{n.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium">{n.title}</span>
              <span className="block text-[12px] leading-snug text-ink-3">{n.sub}</span>
            </span>
            <span className="text-[11px] text-ink-4">{n.date}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function LotsTab({ ownerId }: { ownerId: string }) {
  const buildings = useStore((s) => s.buildings)
  const leases = useStore((s) => s.leases)
  const echeances = useStore((s) => s.echeances)
  const { ol } = useOwnerData(ownerId)
  return (
    <div className="pt-3">
      <div className="mb-4 text-[22px] font-semibold tracking-[-0.02em]">Vos biens</div>
      <div className="space-y-3">
        {ol.map((l) => {
          const b = buildings.find((x) => x.id === l.buildingId)!
          const lease = leases.find((x) => x.id === l.leaseId)
          const e = echeances.find((x) => x.lotId === l.id && x.period === PERIOD)
          return (
            <div key={l.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="flex gap-3 p-3.5">
                <div className="w-20 shrink-0 rounded-lg bg-surface-2 p-1.5">
                  <FloorPlan seed={l.seed} rooms={l.rooms} labels={false} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-medium">{b.name} · {l.number}</div>
                  <div className="text-[12px] text-ink-3">{b.quartier} · {l.type} · {l.surface} m²</div>
                  <div className="num mt-1.5 text-[13px] font-medium">{eur(l.rent)} <span className="font-normal text-ink-3">/ mois</span></div>
                </div>
              </div>
              <div className="grid grid-cols-2 border-t border-line text-[12px]">
                <div className="border-r border-line px-3.5 py-2.5">
                  <div className="text-ink-3">Bail</div>
                  <div className="mt-0.5 font-medium">{lease ? `Jusqu’au ${fmtDate(lease.end)}` : '—'}</div>
                </div>
                <div className="px-3.5 py-2.5">
                  <div className="text-ink-3">Octobre</div>
                  <div className={cn('mt-0.5 font-medium', e && paidOf(e) >= e.rent + e.charges ? 'text-ok' : e ? 'text-warn' : 'text-ink-3')}>
                    {e ? (paidOf(e) >= e.rent + e.charges ? 'Loyer encaissé' : 'En cours de recouvrement') : 'Non loué'}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function FinanceTab({ ownerId }: { ownerId: string }) {
  const { history } = useOwnerData(ownerId)
  const [open, setOpen] = useState<string | null>(PERIOD)
  return (
    <div className="pt-3">
      <div className="mb-1 text-[22px] font-semibold tracking-[-0.02em]">Vos finances</div>
      <div className="mb-4 text-[13px] text-ink-3">Chaque montant est expliqué, sans jargon.</div>
      <div className="space-y-2.5">
        {[...history].reverse().map((h) => {
          const isOpen = open === h.period
          return (
            <div key={h.period} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <button onClick={() => setOpen(isOpen ? null : h.period)} className="flex w-full items-center justify-between px-4 py-3.5 text-left">
                <span>
                  <span className="block text-[14px] font-medium">{capitalize(monthLabel(h.period))}</span>
                  <span className="block text-[12px] text-ink-3">{h.period === PERIOD ? 'En cours' : 'Versé'}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="num text-[15px] font-semibold">{eur(h.net, true)}</span>
                  <ChevronDown size={15} className={cn('text-ink-3 transition-transform', isOpen && 'rotate-180')} />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="space-y-2 border-t border-line px-4 py-3 text-[13px]">
                      <Line k="Loyers encaissés" v={eur(h.s.rentCollected, true)} hint="Ce que vos locataires ont payé (hors charges)" />
                      <Line k="Honoraires de gestion" v={`− ${eur(h.s.commission, true)}`} hint="Selon votre mandat, TVA incluse" />
                      {h.s.fees + h.s.expenses > 0 && <Line k="Frais et interventions" v={`− ${eur(h.s.fees + h.s.expenses, true)}`} hint="Factures réglées pour votre compte" />}
                      {h.period === PERIOD && h.s.previousBalance + h.s.adjustmentsTotal !== 0 && <Line k="Ajustements" v={eur(h.s.previousBalance + h.s.adjustmentsTotal, true)} />}
                      <div className="flex justify-between border-t border-line pt-2 font-semibold">
                        <span>Montant versé</span>
                        <span className="num text-accent">{eur(h.net, true)}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Line({ k, v, hint }: { k: string; v: string; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span>
        <span className="block text-ink-2">{k}</span>
        {hint && <span className="block text-[11.5px] text-ink-4">{hint}</span>}
      </span>
      <span className="num shrink-0">{v}</span>
    </div>
  )
}

function DocsTab({ ownerId }: { ownerId: string }) {
  const documents = useStore((s) => s.documents)
  const toast = useStore((s) => s.toast)
  const docs = [
    { name: 'Relevé de gestion — octobre 2026', kind: 'Relevé', date: '2026-10-20' },
    ...documents.filter((d) => d.ownerId === ownerId && (d.kind === 'Compte-rendu de gestion' || d.kind === 'Mandat' || d.kind === 'Facture')).map((d) => ({ name: d.name, kind: d.kind, date: d.date })),
    { name: 'Relevé de gestion — septembre 2026', kind: 'Relevé', date: '2026-09-20' },
    { name: 'Relevé de gestion — août 2026', kind: 'Relevé', date: '2026-08-20' },
  ]
  return (
    <div className="pt-3">
      <div className="mb-4 text-[22px] font-semibold tracking-[-0.02em]">Documents</div>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {docs.map((d, i) => (
          <button key={i} onClick={() => toast({ title: 'Téléchargement (simulation)', description: d.name, tone: 'success' })} className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-0">
            <span className="flex h-9 w-8 items-center justify-center rounded-md bg-accent-soft text-[9px] font-semibold text-accent">PDF</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium">{d.name}</span>
              <span className="block text-[11.5px] text-ink-3">{d.kind} · {fmtDate(d.date)}</span>
            </span>
            <Download size={15} className="text-ink-3" />
          </button>
        ))}
      </div>
    </div>
  )
}
