import { motion } from 'motion/react'
import { AlertCircle, ArrowRight, ArrowUpRight, CalendarClock, CheckCircle2, FileCheck2, FileSignature, Landmark, ShieldAlert, FileText, Cpu, CircleDollarSign, Hourglass } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { AnimatedNumber, CollectionCurve, MonthlyBars, Sparkline, StackBar } from '../components/ui/charts'
import { Badge, Button, Card, CardHeader, cn, type Tone } from '../components/ui/primitives'
import { PERIOD, TODAY, addDays, daysBetween, historicalCollections } from '../data/seed'
import { dueOf, paidOf, statusOf, totalOf } from '../lib/finance'
import { eur, fmtDayMonth, monthLabel, pct, relDays, todayLong } from '../lib/format'
import { useMetrics } from '../lib/selectors'
import { useStore } from '../store/store'

export default function Dashboard() {
  const m = useMetrics()
  const nav = useNavigate()
  const echeances = useStore((s) => s.echeances)
  const tenants = useStore((s) => s.tenants)
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const leases = useStore((s) => s.leases)
  const operations = useStore((s) => s.operations)

  // Courbes d'encaissement cumulées
  const curves = useMemo(() => {
    const days = 31
    const cum = (period: string) => {
      const arr = new Array(days).fill(0)
      echeances
        .filter((e) => e.period === period)
        .forEach((e) =>
          e.payments.forEach((p) => {
            const [y, mo, d] = p.date.split('-').map(Number)
            const pm = `${y}-${String(mo).padStart(2, '0')}`
            const idx = pm < period ? 0 : pm > period ? days - 1 : d - 1
            arr[idx] += p.amount
          }),
        )
      for (let i = 1; i < days; i++) arr[i] += arr[i - 1]
      return arr
    }
    return { current: cum(PERIOD), previous: cum('2026-09') }
  }, [echeances])
  const todayIdx = Number(TODAY.slice(8)) - 1

  const monthly = useMemo(() => {
    const rows = historicalCollections.map((h) => ({ label: monthLabel(h.period, true).split(' ')[0], a: m.called * h.called, b: m.called * h.collected }))
    ;['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'].forEach((p) => {
      const es = echeances.filter((e) => e.period === p)
      rows.push({ label: monthLabel(p, true).split(' ')[0], a: es.reduce((s, e) => s + totalOf(e), 0), b: es.reduce((s, e) => s + paidOf(e), 0) })
    })
    return rows
  }, [echeances, m.called])

  const statusCounts = useMemo(() => {
    const c = { paye: 0, partiel: 0, retard: 0, a_venir: 0 }
    const v = { paye: 0, partiel: 0, retard: 0, a_venir: 0 }
    m.cur.forEach((e) => {
      const s = statusOf(e)
      c[s]++
      v[s] += s === 'paye' ? paidOf(e) : s === 'partiel' ? paidOf(e) : totalOf(e)
    })
    return { c, v }
  }, [m.cur])

  const bellandi = tenants.find((t) => t.lastName === 'Bellandi')!
  const bellandiDue = echeances.filter((e) => e.tenantId === bellandi.id && e.due <= TODAY).reduce((a, e) => a + dueOf(e), 0)
  const readyAmount = m.statements.filter((s) => s.rev.status === 'pret').reduce((a, s) => a + s.st.net, 0)
  const expired = m.expiredInsurance[0]
  const expiredLot = lots.find((l) => l.id === expired?.lotId)
  const expiredB = buildings.find((b) => b.id === expiredLot?.buildingId)

  const actions: Action[] = ([
    { tone: 'danger', icon: <AlertCircle size={15} />, count: m.lateTenants.length, title: 'loyers en retard', sub: `${eur(m.unpaid)} d’impayés au total · dont ${eur(bellandiDue)} pour M. Bellandi (2 échéances)`, cta: 'Préparer les relances', to: '/finances/loyers?filtre=retard' },
    { tone: 'warn', icon: <CalendarClock size={15} />, count: m.ending.length, title: 'baux arrivent à échéance', sub: `Prochaine échéance ${relDays(m.ending.map((l) => l.end).sort()[0] ?? TODAY)} · décision de renouvellement attendue`, cta: 'Décider', to: '/baux?onglet=echeance' },
    { tone: 'brass', icon: <FileSignature size={15} />, count: m.toValidate.length, title: 'contrats nécessitent une validation', sub: 'Préparés par Hugo Fabre · Le Port Lumière 3A, Le Carré Saint-Charles 4B', cta: 'Relire et valider', to: '/baux?onglet=brouillon' },
    { tone: 'accent', icon: <Landmark size={15} />, count: m.readyVirements, title: 'virements propriétaires à préparer', sub: `${eur(readyAmount)} net à reverser · échéance mandats le 20 octobre`, cta: 'Préparer les virements', to: '/finances/reversements' },
    { tone: 'danger', icon: <ShieldAlert size={15} />, count: m.expiredInsurance.length, title: 'attestation d’assurance expirée', sub: expired ? `${expired.civility} ${expired.lastName} · ${expiredB?.name} ${expiredLot?.number} · expirée le 30 sept.` : '—', cta: 'Demander l’attestation', to: '/gestion?type=assurance' },
    { tone: 'neutral', icon: <FileText size={15} />, count: m.crg.length, title: 'comptes-rendus de gestion disponibles', sub: 'Troisième trimestre 2026 · générés automatiquement le 5 octobre', cta: 'Relire et envoyer', to: '/documents?type=crg' },
    { tone: 'warn', icon: <Hourglass size={15} />, count: m.partialCount, title: 'paiements partiels à suivre', sub: 'Soldes restants à encaisser sur l’échéance d’octobre', cta: 'Voir', to: '/finances/loyers?filtre=partiel' },
  ] as Action[]).filter((a) => a.count > 0)

  // Échéancier 90 jours
  const horizon = addDays(TODAY, 92)
  const timeline = useMemo(() => {
    const items: { date: string; label: string; sub: string; tone: Tone; to: string }[] = []
    const lotLabel = (id: string) => {
      const l = lots.find((x) => x.id === id)
      const b = buildings.find((x) => x.id === l?.buildingId)
      return `${b?.name} · ${l?.number}`
    }
    leases.forEach((l) => {
      if (l.status === 'actif' && l.end > TODAY && l.end <= horizon) items.push({ date: l.end, label: 'Fin de bail', sub: lotLabel(l.lotId), tone: 'accent', to: `/patrimoine/${l.lotId}` })
      if (l.status === 'preavis' && l.end <= horizon) items.push({ date: l.end, label: 'Départ locataire', sub: lotLabel(l.lotId), tone: 'warn', to: `/patrimoine/${l.lotId}` })
      if ((l.status === 'brouillon' || l.status === 'signature') && l.start <= horizon) items.push({ date: l.start, label: 'Entrée locataire', sub: lotLabel(l.lotId), tone: 'ok', to: `/patrimoine/${l.lotId}` })
    })
    tenants.forEach((t) => {
      if (t.lotId && t.insuranceExpiry > TODAY && t.insuranceExpiry <= addDays(TODAY, 30)) items.push({ date: t.insuranceExpiry, label: 'Assurance expire', sub: lotLabel(t.lotId), tone: 'brass', to: '/gestion?type=assurance' })
    })
    operations.forEach((o) => {
      if (o.kind === 'travaux' && o.due) items.push({ date: o.due, label: 'Fin de travaux', sub: lotLabel(o.lotId), tone: 'info', to: `/gestion` })
      if (o.kind === 'depot' && o.due) items.push({ date: o.due, label: 'Restitution dépôt', sub: lotLabel(o.lotId), tone: 'danger', to: `/gestion` })
    })
    return items.sort((a, b) => a.date.localeCompare(b.date))
  }, [leases, tenants, operations, lots, buildings])

  const quartiers = useMemo(() => {
    const map = new Map<string, { lots: number; occ: number; rent: number }>()
    lots.forEach((l) => {
      const q = buildings.find((b) => b.id === l.buildingId)!.quartier
      const v = map.get(q) ?? { lots: 0, occ: 0, rent: 0 }
      v.lots++
      if (l.status === 'loue' || l.status === 'preavis') {
        v.occ++
        v.rent += l.rent
      }
      map.set(q, v)
    })
    return [...map.entries()].sort((a, b) => b[1].rent - a[1].rent)
  }, [lots, buildings])
  const maxRent = Math.max(...quartiers.map((q) => q[1].rent))

  return (
    <Page wide>
      {/* En-tête narratif */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[760px]">
          <div className="text-[12.5px] text-ink-3">{todayLong()}</div>
          <h1 className="mt-1 font-display text-[40px] leading-[1.05] tracking-[-0.01em] text-ink">Bonjour Camille.</h1>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-2">
            Votre portefeuille de <b className="font-semibold text-ink">{m.lotsCount} lots</b> est occupé à <b className="font-semibold text-ink">{pct(m.occupancy * 100)}</b>.{' '}
            <b className="font-semibold text-ink">{pct(m.collectionRate * 100, 0)}</b> des loyers d’octobre sont déjà encaissés, il reste <b className="font-semibold text-ink">{eur(m.called - m.collected)}</b> à percevoir. <b className="font-semibold text-ink">{actions.length} sujets</b> demandent votre attention.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => nav('/finances/reversements')} icon={<CircleDollarSign size={14} />}>
            Reversements d’octobre
          </Button>
          <Button variant="accent" onClick={() => nav('/baux/nouveau')} icon={<FileSignature size={14} />}>
            Créer un bail
          </Button>
        </div>
      </div>

      {/* Bandeau d'indicateurs */}
      <Card className="mb-5 grid grid-cols-2 overflow-hidden md:grid-cols-4 2xl:grid-cols-8">
        <Metric label="Lots gérés" onClick={() => nav('/patrimoine')} value={<AnimatedNumber value={m.lotsCount} format={(n) => Math.round(n).toString()} />} sub={`${buildings.length} immeubles · 22 propriétaires`} />
        <Metric label="Taux d’occupation" onClick={() => nav('/patrimoine?statut=vacant')} value={<AnimatedNumber value={m.occupancy * 100} format={(n) => pct(n)} />} sub={`${m.vacant} vacants · ${m.toValidate.length + m.inSignature.length} en signature`} spark={[93.1, 93.8, 94.2, 95.0, 94.6, 95.8, 94.8]} />
        <Metric label="Loyers appelés · oct." onClick={() => nav('/finances/loyers')} value={<AnimatedNumber value={m.called} format={(n) => eur(n)} />} sub={`${m.cur.length} échéances`} />
        <Metric label="Loyers encaissés" onClick={() => nav('/finances/loyers?filtre=paye')} value={<AnimatedNumber value={m.collected} format={(n) => eur(n)} />} sub={<span className="text-ok">{pct(m.collectionRate * 100)} de l’appelé</span>} spark={curves.current.slice(0, todayIdx + 1).filter((_, i) => i % 2 === 0)} />
        <Metric label="Impayés" tone="danger" onClick={() => nav('/finances/loyers?filtre=retard')} value={<AnimatedNumber value={m.unpaid} format={(n) => eur(n)} />} sub={`${m.lateTenants.length} retards · ${m.partialCount} partiels`} />
        <Metric label="Commissions · oct." onClick={() => nav('/finances/reversements')} value={<AnimatedNumber value={m.commissions} format={(n) => eur(n)} />} sub="TTC, sur encaissements" spark={[38.2, 39.1, 39.4, 40.2, 40.9, 41.3, 40.1]} />
        <Metric label="À reverser" onClick={() => nav('/finances/reversements')} value={<AnimatedNumber value={m.toReverse} format={(n) => eur(n)} />} sub={`${m.readyVirements} virements prêts`} />
        <Metric label="Baux à échéance" onClick={() => nav('/baux?onglet=echeance')} value={<AnimatedNumber value={m.ending.length} format={(n) => Math.round(n).toString()} />} sub="dans les 90 jours" last />
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* Centre d'actions */}
        <Card>
          <CardHeader
            title="À traiter"
            subtitle="Préparé par le moteur ce matin · vous gardez la main sur chaque envoi"
            right={<Badge tone="neutral">{actions.reduce((a, b) => a + b.count, 0)} éléments</Badge>}
          />
          <div className="px-2 pb-2">
            {actions.map((a, i) => (
              <ActionRow key={i} a={a} i={i} onClick={() => nav(a.to)} />
            ))}
          </div>
        </Card>

        {/* Encaissements */}
        <Card>
          <CardHeader title="Encaissements d’octobre" subtitle={`Au ${fmtDayMonth(TODAY)} · courbe cumulée comparée à septembre`} right={<button onClick={() => nav('/finances/loyers')} className="flex items-center gap-1 text-[12px] font-medium text-ink-3 hover:text-ink">Détail <ArrowUpRight size={12} /></button>} />
          <div className="px-4 pb-4">
            <div className="flex items-baseline gap-2">
              <AnimatedNumber value={m.collected} format={(n) => eur(n)} className="text-[28px] font-semibold tracking-[-0.025em]" />
              <span className="num text-[13px] text-ink-3">sur {eur(m.called)}</span>
            </div>
            <StackBar
              className="mt-3"
              segments={[
                { value: statusCounts.v.paye, color: 'var(--ok)', label: 'Payé' },
                { value: statusCounts.v.partiel, color: 'var(--warn)', label: 'Partiel' },
                { value: statusCounts.v.retard, color: 'var(--danger)', label: 'Retard' },
                { value: statusCounts.v.a_venir, color: 'var(--line-strong)', label: 'À venir' },
              ]}
            />
            <div className="mt-2.5 grid grid-cols-4 gap-2 text-[11.5px]">
              {[
                ['Payés', statusCounts.c.paye, 'bg-ok', 'paye'],
                ['Partiels', statusCounts.c.partiel, 'bg-warn', 'partiel'],
                ['En retard', statusCounts.c.retard, 'bg-danger', 'retard'],
                ['À venir', statusCounts.c.a_venir, 'bg-line-strong', 'a_venir'],
              ].map(([l, c, dot, f]) => (
                <button key={l as string} onClick={() => nav(`/finances/loyers?filtre=${f}`)} className="rounded-md px-1.5 py-1 text-left hover:bg-sunken">
                  <div className="flex items-center gap-1.5 text-ink-3"><span className={cn('h-1.5 w-1.5 rounded-full', dot as string)} />{l}</div>
                  <div className="num mt-0.5 text-[13px] font-medium text-ink">{c as number}</div>
                </button>
              ))}
            </div>
            <div className="mt-4">
              <CollectionCurve current={curves.current} previous={curves.previous} todayIndex={todayIdx} total={m.called} format={(n) => eur(n)} />
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* Échéancier */}
        <Card>
          <CardHeader title="Échéancier · 90 jours" subtitle="Fins de bail, départs, entrées, assurances et travaux" />
          <div className="px-4 pb-4">
            <TimelineAxis items={timeline} onOpen={(to) => nav(to)} />
            <div className="mt-4 grid gap-x-6 sm:grid-cols-2">
              {timeline.slice(0, 10).map((t, i) => (
                <button key={i} onClick={() => nav(t.to)} className="group flex items-center gap-3 border-b border-line py-2 text-left last:border-0 hover:bg-surface-2">
                  <span className="num w-12 shrink-0 text-[12px] text-ink-3">{fmtDayMonth(t.date)}</span>
                  <Badge tone={t.tone} dot>{t.label}</Badge>
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-2">{t.sub}</span>
                  <ArrowRight size={12} className="text-ink-4 opacity-0 transition group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Activité du moteur */}
        <Card>
          <CardHeader icon={<Cpu size={14} />} title="Activité du moteur" subtitle="Ce que LocMate a fait pour vous, en toute transparence" right={<button onClick={() => nav('/parametres?tab=automatisations')} className="text-[12px] font-medium text-ink-3 hover:text-ink">Règles</button>} />
          <ol className="relative px-4 pb-4">
            <span className="absolute top-2 bottom-6 left-[27px] w-px bg-line" />
            {[
              ['07:20', 'Relances préparées', `${m.lateTenants.length} brouillons, en attente de votre validation`, 'brass'],
              ['07:15', 'Retards détectés', `${m.lateTenants.length} échéances non soldées à J+5`, 'danger'],
              ['07:02', 'Rapprochement bancaire', '3 virements associés automatiquement à leurs échéances', 'ok'],
              ['06:00', 'Commissions recalculées', `${m.cur.length} lots · ${eur(m.commissions)} TTC selon 22 mandats`, 'accent'],
              ['Hier', 'Quittances générées', '2 quittances envoyées après règlement complet', 'ok'],
              ['10 oct.', 'Reversements émis', '6 virements propriétaires validés par Léa Moreau', 'accent'],
            ].map(([time, title, sub, tone], i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.05 }} className="relative flex gap-3 py-2">
                <span className="num w-10 shrink-0 pt-[1px] text-right text-[11px] text-ink-4">{time}</span>
                <span className={cn('relative z-10 mt-[5px] h-[9px] w-[9px] shrink-0 rounded-full border-2 border-surface', { danger: 'bg-danger', ok: 'bg-ok', accent: 'bg-accent', brass: 'bg-brass' }[tone as string])} />
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium text-ink">{title}</span>
                  <span className="block text-[12px] text-ink-3">{sub}</span>
                </span>
              </motion.li>
            ))}
          </ol>
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Appelé et encaissé · 12 mois" subtitle="Loyers et provisions sur charges" right={<div className="flex items-center gap-3 text-[11.5px] text-ink-3"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px] bg-line-strong" />Appelé</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px] bg-accent" />Encaissé</span></div>} />
          <div className="px-4 pt-2 pb-4">
            <MonthlyBars data={monthly} format={(n) => eur(n)} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Portefeuille par quartier" subtitle="Loyers mensuels en place et occupation" />
          <div className="px-4 pb-3">
            {quartiers.map(([q, v], i) => (
              <button key={q} onClick={() => nav(`/patrimoine?quartier=${encodeURIComponent(q)}`)} className="group flex w-full items-center gap-3 border-b border-line py-2.5 text-left last:border-0">
                <span className="w-32 shrink-0 text-[12.5px] font-medium text-ink">{q}</span>
                <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
                  <motion.span className="absolute inset-y-0 left-0 rounded-full bg-accent/70 group-hover:bg-accent" initial={{ width: 0 }} animate={{ width: `${(v.rent / maxRent) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.06 }} />
                </span>
                <span className="num w-24 text-right text-[12.5px]">{eur(v.rent)}</span>
                <span className="num w-16 text-right text-[11.5px] text-ink-3">{v.occ}/{v.lots} lots</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </Page>
  )
}

interface Action {
  tone: Tone
  icon: ReactNode
  count: number
  title: string
  sub: string
  cta: string
  to: string
}

function ActionRow({ a, i, onClick }: { a: Action; i: number; onClick: () => void }) {
  const toneCls: Record<string, string> = {
    danger: 'bg-danger-soft text-danger',
    warn: 'bg-warn-soft text-warn',
    brass: 'bg-brass-soft text-brass',
    accent: 'bg-accent-soft text-accent',
    neutral: 'bg-sunken text-ink-2',
    ok: 'bg-ok-soft text-ok',
    info: 'bg-info-soft text-info',
  }
  return (
    <motion.button
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + i * 0.04, duration: 0.3 }}
      onClick={onClick}
      className="group flex w-full items-center gap-3.5 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-surface-2"
    >
      <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', toneCls[a.tone])}>{a.icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] text-ink">
          <span className="num font-semibold">{a.count}</span> {a.title}
        </span>
        <span className="block truncate text-[12px] text-ink-3">{a.sub}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-ink-3 transition-colors group-hover:bg-surface group-hover:text-ink group-hover:shadow-sm group-hover:ring-1 group-hover:ring-line">
        <span className="hidden sm:inline">{a.cta}</span>
        <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
      </span>
    </motion.button>
  )
}

function Metric({ label, value, sub, spark, tone, onClick, last }: { label: string; value: ReactNode; sub?: ReactNode; spark?: number[]; tone?: 'danger'; onClick?: () => void; last?: boolean }) {
  return (
    <button onClick={onClick} className={cn('group relative flex flex-col items-start border-line px-4 py-3.5 text-left transition-colors hover:bg-surface-2', !last && '2xl:border-r', 'border-b 2xl:border-b-0 [&:nth-child(odd)]:border-r md:[&:nth-child(4n)]:border-r-0 md:border-r 2xl:[&:nth-child(4n)]:border-r')}>
      <span className="flex w-full items-center justify-between text-[11.5px] text-ink-3">
        {label}
        <ArrowUpRight size={11} className="opacity-0 transition group-hover:opacity-100" />
      </span>
      <span className={cn('mt-1.5 text-[19px] font-semibold tracking-[-0.02em]', tone === 'danger' ? 'text-danger' : 'text-ink')}>{value}</span>
      <span className="mt-1 flex w-full items-center justify-between gap-2">
        <span className="truncate text-[11.5px] text-ink-3">{sub}</span>
        {spark && <Sparkline data={spark} width={44} height={16} fill={false} />}
      </span>
    </button>
  )
}

function TimelineAxis({ items, onOpen }: { items: { date: string; label: string; sub: string; tone: Tone }[]; onOpen: (to: string) => void }) {
  const span = 92
  const months = ['2026-11-01', '2026-12-01', '2027-01-01']
  const color: Record<string, string> = { accent: 'var(--accent)', warn: 'var(--warn)', ok: 'var(--ok)', brass: 'var(--brass)', info: 'var(--info)', danger: 'var(--danger)', neutral: 'var(--ink-3)' }
  return (
    <div className="relative mt-1 h-14">
      <div className="absolute top-7 right-0 left-0 h-px bg-line-strong" />
      <div className="absolute top-[22px] left-0 flex flex-col items-start">
        <span className="h-3 w-[2px] rounded bg-ink" />
        <span className="mt-1.5 text-[10.5px] font-medium text-ink">Aujourd’hui</span>
      </div>
      {months.map((d) => (
        <div key={d} className="absolute top-[24px]" style={{ left: `${(daysBetween(TODAY, d) / span) * 100}%` }}>
          <span className="block h-2 w-px bg-ink-4" />
          <span className="mt-2 block -translate-x-1/2 text-[10.5px] text-ink-3 capitalize">{monthLabel(d.slice(0, 7), true).split(' ')[0]}</span>
        </div>
      ))}
      {items.map((t, i) => (
        <motion.span
          key={i}
          title={`${fmtDayMonth(t.date)} · ${t.label} · ${t.sub}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 + i * 0.03, type: 'spring', stiffness: 500, damping: 25 }}
          className="absolute h-2.5 w-2.5 cursor-pointer rounded-full border-2 border-surface shadow-sm"
          style={{ left: `calc(${(daysBetween(TODAY, t.date) / span) * 100}% - 5px)`, top: 22 - (i % 3) * 7, background: color[t.tone] }}
        />
      ))}
    </div>
  )
}
