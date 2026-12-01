import { motion } from 'motion/react'
import { AlertTriangle, ArrowRight, Check, CheckCircle2, ChevronRight, Circle, FileText, Landmark, Send, ShieldAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { StatementBreakdown } from '../components/StatementBreakdown'
import { AnimatedNumber, Waterfall } from '../components/ui/charts'
import { Logo } from '../components/ui/illustrations'
import { Avatar, Badge, Button, Card, CardHeader, Checkbox, cn, DemoNote, KeyValue, Spinner } from '../components/ui/primitives'
import { Drawer, Modal } from '../components/ui/overlay'
import { AGENCY, PERIOD } from '../data/seed'
import type { Owner } from '../data/types'
import { r2, type OwnerStatement } from '../lib/finance'
import { capitalize, eur, fmtDate, monthLabel, pct } from '../lib/format'
import { useMetrics } from '../lib/selectors'
import { revStatusMeta } from '../lib/status'
import { useStore } from '../store/store'

export default function Reversements() {
  const m = useMetrics()
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const mandates = useStore((s) => s.mandates)
  const setStatus = useStore((s) => s.setReversementStatus)
  const toast = useStore((s) => s.toast)
  const [open, setOpen] = useState<string | null>(params.get('proprietaire'))
  const [selected, setSelected] = useState<string[]>([])
  const [batch, setBatch] = useState(false)
  const [statementFor, setStatementFor] = useState<string | null>(null)

  const rows = m.statements
  const ready = rows.filter((r) => r.rev.status === 'pret')
  useEffect(() => setSelected(ready.map((r) => r.owner.id)), [ready.length])

  const totals = useMemo(() => {
    const sum = (f: (s: OwnerStatement) => number) => r2(rows.reduce((a, r) => a + f(r.st), 0))
    return {
      rent: sum((s) => s.rentCollected),
      commission: sum((s) => s.commission),
      commissionHT: sum((s) => s.commissionHT),
      fees: sum((s) => s.fees + s.expenses),
      adj: sum((s) => s.previousBalance + s.adjustmentsTotal),
      net: sum((s) => s.net),
      charges: sum((s) => s.chargesKept),
    }
  }, [rows])

  const byRate = useMemo(() => {
    const map = new Map<number, { count: number; amount: number }>()
    rows.forEach((r) => {
      const md = mandates.find((x) => x.ownerId === r.owner.id)!
      const v = map.get(md.rate) ?? { count: 0, amount: 0 }
      v.count++
      v.amount += r.st.commission
      map.set(md.rate, v)
    })
    return [...map.entries()].sort((a, b) => a[0] - b[0])
  }, [rows, mandates])
  const maxRate = Math.max(...byRate.map((b) => b[1].amount))

  const openRow = rows.find((r) => r.owner.id === open)
  const selTotal = rows.filter((r) => selected.includes(r.owner.id)).reduce((a, r) => a + r.st.net, 0)

  return (
    <Page
      wide
      title="Commissions & reversements"
      subtitle={`${capitalize(monthLabel(PERIOD))} · ${rows.length} mandats · chaque montant est calculé par un moteur déterministe et justifiable`}
      actions={
        <>
          <Button icon={<FileText size={14} />} onClick={() => setStatementFor(rows[0].owner.id)}>Relevés propriétaires</Button>
          <Button variant="primary" icon={<Landmark size={14} />} onClick={() => setBatch(true)} disabled={!selected.length}>
            Préparer les virements · {selected.length}
          </Button>
        </>
      }
    >
      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Des loyers encaissés au net reversé" subtitle="Portefeuille complet · octobre 2026" />
          <div className="px-5 pt-4 pb-5">
            <Waterfall
              format={(n) => eur(n)}
              steps={[
                { label: 'Loyers encaissés', value: totals.rent, kind: 'start' },
                { label: 'Commissions', value: totals.commission, kind: 'minus' },
                { label: 'Frais & dépenses', value: totals.fees, kind: 'minus' },
                { label: 'Soldes & ajustements', value: Math.abs(totals.adj), kind: totals.adj < 0 ? 'minus' : 'plus' },
                { label: 'Net propriétaires', value: totals.net, kind: 'total' },
              ]}
            />
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line pt-3 text-[11.5px] text-ink-3">
              <span>Hors provisions sur charges ({eur(totals.charges)}) et dépôts de garantie, traités sur leurs comptes propres.</span>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Honoraires de l’agence" subtitle="Calculés selon le taux de chaque mandat" />
          <div className="px-5 pb-5">
            <div className="flex items-baseline gap-2">
              <AnimatedNumber value={totals.commission} format={(n) => eur(n, true)} className="text-[26px] font-semibold tracking-[-0.025em]" />
              <span className="text-[12px] text-ink-3">TTC</span>
            </div>
            <div className="num mt-0.5 text-[12px] text-ink-3">
              {eur(totals.commissionHT, true)} HT · {eur(totals.commission - totals.commissionHT, true)} TVA 20 %
            </div>
            <div className="mt-5 space-y-2">
              {byRate.map(([rate, v]) => (
                <div key={rate} className="flex items-center gap-3 text-[12px]">
                  <span className="num w-12 text-ink-2">{pct(rate, rate % 1 ? 1 : 0)}</span>
                  <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
                    <motion.span className="absolute inset-y-0 left-0 rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${(v.amount / maxRate) * 100}%` }} transition={{ duration: 0.8 }} />
                  </span>
                  <span className="num w-20 text-right">{eur(v.amount)}</span>
                  <span className="w-16 text-right text-ink-3">{v.count} mandat{v.count > 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
            <button onClick={() => nav('/parametres?tab=commissions')} className="mt-4 flex items-center gap-1 text-[12px] font-medium text-accent hover:underline">
              Configurer les règles de commission <ArrowRight size={12} />
            </button>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-[13px]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left text-[11.5px] text-ink-3">
                <th className="h-9 w-10 pl-4">
                  <Checkbox checked={selected.length === ready.length && ready.length > 0} indeterminate={selected.length > 0 && selected.length < ready.length} onChange={(v) => setSelected(v ? ready.map((r) => r.owner.id) : [])} />
                </th>
                <th className="font-medium">Propriétaire</th>
                <th className="text-right font-medium">Lots</th>
                <th className="text-right font-medium">Encaissé</th>
                <th className="text-right font-medium">Commission</th>
                <th className="text-right font-medium">Frais</th>
                <th className="text-right font-medium">Solde ant. / ajust.</th>
                <th className="text-right font-medium">Net à reverser</th>
                <th className="pl-5 font-medium">Statut</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ owner, st, rev }) => {
                const md = mandates.find((x) => x.ownerId === owner.id)!
                const adj = st.previousBalance + st.adjustmentsTotal
                return (
                  <tr key={owner.id} onClick={() => setOpen(owner.id)} className={cn('group cursor-pointer border-b border-line last:border-0 hover:bg-surface-2', open === owner.id && 'bg-surface-2')}>
                    <td className="pl-4" onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={selected.includes(owner.id)} onChange={(v) => rev.status === 'pret' && setSelected(v ? [...selected, owner.id] : selected.filter((x) => x !== owner.id))} />
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={owner.name} hue={owner.hue} size={26} square={owner.kind === 'societe'} />
                        <div className="min-w-0">
                          <div className="truncate font-medium">{owner.name}</div>
                          <div className="text-[11.5px] text-ink-3">
                            {md.ref} · {pct(md.rate, md.rate % 1 ? 1 : 0)} {md.base === 'cc_encaisse' ? 'CC' : 'HC'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="num text-right text-ink-2">{st.lines.length}</td>
                    <td className="num text-right">{eur(st.rentCollected, true)}</td>
                    <td className="num text-right text-ink-2">− {eur(st.commission, true)}</td>
                    <td className="num text-right text-ink-2">{st.fees + st.expenses ? `− ${eur(st.fees + st.expenses, true)}` : '—'}</td>
                    <td className={cn('num text-right', adj < 0 ? 'text-danger' : adj > 0 ? 'text-ok' : 'text-ink-4')}>{adj ? `${adj > 0 ? '+' : '−'} ${eur(Math.abs(adj), true)}` : '—'}</td>
                    <td className="num text-right font-semibold">{eur(st.net, true)}</td>
                    <td className="pl-5">
                      <Badge tone={revStatusMeta[rev.status].tone} dot>{revStatusMeta[rev.status].label}</Badge>
                    </td>
                    <td className="pr-3">
                      <ChevronRight size={14} className="text-ink-4 transition group-hover:translate-x-0.5 group-hover:text-ink-2" />
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-line-strong bg-surface-2 text-[12.5px] font-medium">
                <td />
                <td className="py-2.5">Total portefeuille</td>
                <td className="num text-right">{rows.reduce((a, r) => a + r.st.lines.length, 0)}</td>
                <td className="num text-right">{eur(totals.rent, true)}</td>
                <td className="num text-right">− {eur(totals.commission, true)}</td>
                <td className="num text-right">− {eur(totals.fees, true)}</td>
                <td className="num text-right">{eur(totals.adj, true)}</td>
                <td className="num text-right text-accent">{eur(totals.net, true)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      {/* Détail propriétaire */}
      <Drawer
        open={!!openRow}
        onClose={() => (setOpen(null), params.get('proprietaire') && setParams({}, { replace: true }))}
        width={600}
        title={openRow?.owner.name}
        subtitle={openRow ? `Reversement d’octobre 2026 · mandat ${mandates.find((x) => x.ownerId === openRow.owner.id)?.ref}` : ''}
      >
        {openRow && <OwnerPanel owner={openRow.owner} st={openRow.st} status={openRow.rev.status} onStatement={() => setStatementFor(openRow.owner.id)} onValidate={() => (setStatus([openRow.owner.id], 'pret'), toast({ title: 'Reversement validé', description: 'Ajouté aux virements prêts à être émis.', tone: 'success' }))} />}
      </Drawer>

      <BatchModal open={batch} onClose={() => setBatch(false)} ownerIds={selected} total={selTotal} onDone={() => (setStatus(selected, 'en_cours'), setSelected([]))} />
      <StatementModal ownerId={statementFor} onClose={() => setStatementFor(null)} />
    </Page>
  )
}

function OwnerPanel({ owner, st, status, onStatement, onValidate }: { owner: Owner; st: OwnerStatement; status: string; onStatement: () => void; onValidate: () => void }) {
  const mandate = useStore((s) => s.mandates.find((m) => m.ownerId === owner.id))!
  const buildings = useStore((s) => s.buildings)
  const leases = useStore((s) => s.leases)
  const nav = useNavigate()
  return (
    <div className="space-y-5 p-5">
      <div className="rounded-xl border border-line bg-surface-2 p-4">
        <div className="text-[12px] text-ink-3">Net à reverser</div>
        <div className="num mt-1 text-[28px] font-semibold tracking-[-0.025em] text-accent">{eur(st.net, true)}</div>
        <div className="mt-1 text-[12px] text-ink-3">
          Virement prévu le {mandate.reversementDay} octobre · {owner.iban}
        </div>
        {status === 'a_verifier' && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-warn-soft px-3 py-2 text-[12px] text-warn">
            <AlertTriangle size={13} className="mt-[1px] shrink-0" />
            <span className="flex-1">
              {st.previousBalance < 0 ? `Solde antérieur débiteur de ${eur(Math.abs(st.previousBalance), true)} reporté — vérifiez avant validation.` : 'Solde antérieur créditeur reporté — vérifiez la justification.'}
            </span>
            <Button size="xs" variant="primary" onClick={onValidate}>Valider</Button>
          </div>
        )}
        {status === 'bloque' && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2 text-[12px] text-danger">
            <ShieldAlert size={13} className="mt-[1px] shrink-0" />
            Coordonnées bancaires modifiées récemment : confirmation du mandant requise avant tout virement (contrôle anti-fraude).
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 text-[12px] font-medium text-ink-2">Synthèse</div>
        <div className="divide-y divide-line text-[13px]">
          <KeyValue label="Loyers encaissés (part loyer)" value={eur(st.rentCollected, true)} mono />
          <KeyValue label={`Commissions (${pct(mandate.rate, mandate.rate % 1 ? 1 : 0)} TTC)`} value={`− ${eur(st.commission, true)}`} mono />
          {st.fees > 0 && <KeyValue label="Frais prévus au mandat" value={`− ${eur(st.fees, true)}`} mono />}
          {st.expenses > 0 && <KeyValue label="Dépenses imputées" value={`− ${eur(st.expenses, true)}`} mono />}
          {st.previousBalance !== 0 && <KeyValue label="Solde antérieur" value={`${st.previousBalance > 0 ? '+' : '−'} ${eur(Math.abs(st.previousBalance), true)}`} mono />}
          {st.adjustments.map((a) => (
            <KeyValue key={a.label} label={a.label} value={`${a.amount > 0 ? '+' : '−'} ${eur(Math.abs(a.amount), true)}`} mono />
          ))}
          <div className="flex items-center justify-between py-2 font-semibold">
            <span>Net à reverser</span>
            <span className="num text-accent">{eur(st.net, true)}</span>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-ink-2">
          <span>Détail par lot</span>
          <span className="font-normal text-ink-3">Cliquez une ligne pour dérouler le calcul</span>
        </div>
        <div className="space-y-3">
          {st.lines.map((l) => {
            const b = buildings.find((x) => x.id === l.lot.buildingId)!
            const lease = leases.find((x) => x.id === l.lot.leaseId)
            return (
              <Card key={l.lot.id} className="p-3.5">
                <div className="mb-1 flex items-center justify-between">
                  <button onClick={() => nav(`/patrimoine/${l.lot.id}`)} className="text-[13px] font-medium hover:underline">
                    {b.name} · {l.lot.number}
                  </button>
                  {l.called === 0 && <Badge>Non loué</Badge>}
                  {l.called > 0 && l.collected < l.called && <Badge tone={l.collected ? 'warn' : 'danger'}>{l.collected ? 'Encaissement partiel' : 'Non encaissé'}</Badge>}
                </div>
                {l.called > 0 ? <StatementBreakdown st={l} mandateRef={mandate.ref} compact deposit={lease?.deposit} /> : <div className="py-2 text-[12px] text-ink-3">Aucune échéance sur la période.</div>}
              </Card>
            )
          })}
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface-2 p-3 text-[12px] text-ink-2">
        <div className="font-medium text-ink">Flux non reversés</div>
        <div className="mt-1 flex justify-between"><span>Provisions sur charges</span><span className="num">{eur(st.chargesKept, true)}</span></div>
        <div className="flex justify-between"><span>Dépôts de garantie détenus</span><span className="num">{eur(st.depositsHeld, true)}</span></div>
      </div>

      <div className="flex gap-2">
        <Button className="flex-1" icon={<FileText size={14} />} onClick={onStatement}>Relevé du propriétaire</Button>
        <Button className="flex-1" onClick={() => nav(`/proprietaires/${owner.id}`)} iconRight={<ArrowRight size={13} />}>Fiche propriétaire</Button>
      </div>
    </div>
  )
}

function BatchModal({ open, onClose, ownerIds, total, onDone }: { open: boolean; onClose: () => void; ownerIds: string[]; total: number; onDone: () => void }) {
  const owners = useStore((s) => s.owners)
  const toast = useStore((s) => s.toast)
  const [phase, setPhase] = useState<'review' | 'running' | 'done'>('review')
  const [step, setStep] = useState(0)
  const [sentTotal, setSentTotal] = useState(0)
  const [sentCount, setSentCount] = useState(0)
  useEffect(() => {
    if (open) {
      setPhase('review')
      setStep(0)
    }
  }, [open])
  const n = ownerIds.length
  const run = () => {
    setSentTotal(total)
    setSentCount(n)
    setPhase('running')
    ;[1, 2, 3, 4].forEach((s, i) => setTimeout(() => setStep(s), 600 * (i + 1)))
    setTimeout(() => {
      setPhase('done')
      onDone()
      toast({ title: `${n} virements émis (simulation)`, description: `${eur(total, true)} · relevés envoyés aux propriétaires`, tone: 'success' })
    }, 600 * 5)
  }
  const stepsL = ['Contrôle des soldes et des coordonnées bancaires', 'Génération du fichier de virements SEPA (XML)', 'Validation à deux niveaux (gestionnaire + comptable)', 'Transmission à la banque', 'Envoi des relevés aux propriétaires']
  return (
    <Modal open={open} onClose={() => phase !== 'running' && onClose()} title={phase === 'done' ? 'Virements émis' : 'Préparer les virements propriétaires'} subtitle={phase === 'review' ? `${n} propriétaires · ${eur(total, true)}` : `${sentCount} propriétaires · ${eur(sentTotal, true)}`} width={520}>
      <div className="px-5 pb-5">
        {phase === 'review' && (
          <>
            <div className="max-h-[220px] overflow-y-auto rounded-lg border border-line">
              {ownerIds.map((id) => {
                const o = owners.find((x) => x.id === id)!
                return (
                  <div key={id} className="flex items-center justify-between border-b border-line px-3 py-2 text-[12.5px] last:border-0">
                    <span className="truncate">{o.name}</span>
                    <span className="font-mono text-[11px] text-ink-3">{o.iban.slice(-8)}</span>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 space-y-1.5 text-[12.5px]">
              <KeyValue label="Compte débité" value="Compte mandant · Banque démo ••• 4821" />
              <KeyValue label="Date d’exécution" value={fmtDate('2026-10-20', 'long')} />
              <KeyValue label="Montant total" value={eur(total, true)} mono />
            </div>
            <DemoNote className="mt-4">Aucune connexion bancaire : la génération du fichier et l’émission sont simulées.</DemoNote>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Annuler</Button>
              <Button variant="primary" icon={<Send size={13} />} onClick={run}>Émettre {n} virements</Button>
            </div>
          </>
        )}
        {phase !== 'review' && (
          <div className="space-y-2 py-2">
            {stepsL.map((l, i) => (
              <motion.div key={l} initial={{ opacity: 0.3 }} animate={{ opacity: step >= i || phase === 'done' ? 1 : 0.35 }} className="flex items-center gap-2.5 text-[13px]">
                {step > i || phase === 'done' ? <CheckCircle2 size={15} className="text-ok" /> : step === i ? <Spinner className="text-accent" /> : <Circle size={15} className="text-ink-4" />}
                {l}
              </motion.div>
            ))}
            {phase === 'done' && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center justify-between rounded-lg bg-ok-soft px-3.5 py-3">
                <span className="flex items-center gap-2 text-[13px] font-medium text-ok"><Check size={15} /> {sentCount} virements · {eur(sentTotal, true)} transmis</span>
                <Button size="sm" onClick={onClose}>Fermer</Button>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}

export function StatementModal({ ownerId, onClose }: { ownerId: string | null; onClose: () => void }) {
  const owner = useStore((s) => s.owners.find((o) => o.id === ownerId))
  const m = useMetrics()
  const buildings = useStore((s) => s.buildings)
  const toast = useStore((s) => s.toast)
  const row = m.statements.find((r) => r.owner.id === ownerId)
  return (
    <Modal open={!!owner} onClose={onClose} width={720} title="Relevé de gestion" subtitle="Aperçu du document envoyé au propriétaire" footer={<><Button variant="ghost" onClick={onClose}>Fermer</Button><Button variant="primary" icon={<Send size={13} />} onClick={() => (onClose(), toast({ title: 'Relevé envoyé (simulation)', description: `${owner?.email} · disponible aussi dans son espace propriétaire`, tone: 'success' }))}>Envoyer au propriétaire</Button></>}>
      {owner && row && (
        <div className="max-h-[62vh] overflow-y-auto bg-sunken px-6 py-6">
          <div className="mx-auto max-w-[600px] bg-paper p-10 font-sans text-[11.5px] text-[#2a2a2e] shadow-md ring-1 ring-black/5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Logo size={22} />
                <div>
                  <div className="text-[12px] font-semibold text-[#18181b]">{AGENCY.legal}</div>
                  <div className="text-[10px] text-[#77756f]">{AGENCY.address}</div>
                </div>
              </div>
              <div className="text-right text-[10px] text-[#77756f]">
                Relevé n° RG-2026-10-{owner.id.toUpperCase()}
                <br />
                Émis le 20 octobre 2026
              </div>
            </div>
            <div className="mt-8">
              <div className="font-display text-[24px] text-[#18181b]">Relevé de gestion — octobre 2026</div>
              <div className="mt-1 text-[#55534e]">{owner.name} · {owner.address}</div>
            </div>
            <table className="mt-6 w-full">
              <thead>
                <tr className="border-b border-[#d9d3c6] text-left text-[9.5px] tracking-wider text-[#77756f] uppercase">
                  <th className="py-1.5 font-medium">Lot</th>
                  <th className="text-right font-medium">Encaissé</th>
                  <th className="text-right font-medium">Honoraires</th>
                  <th className="text-right font-medium">Frais</th>
                  <th className="text-right font-medium">Net</th>
                </tr>
              </thead>
              <tbody>
                {row.st.lines.map((l) => (
                  <tr key={l.lot.id} className="border-b border-[#ece7dc]">
                    <td className="py-1.5">{buildings.find((b) => b.id === l.lot.buildingId)?.name} · {l.lot.number}</td>
                    <td className="num text-right">{eur(l.rentPart, true)}</td>
                    <td className="num text-right">− {eur(l.commission, true)}</td>
                    <td className="num text-right">{l.expenses.length || l.fees.length ? `− ${eur(l.expenses.reduce((a, b) => a + b.amount, 0) + l.fees.reduce((a, b) => a + b.amount, 0), true)}` : '—'}</td>
                    <td className="num text-right font-medium">{eur(l.net, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 ml-auto w-64 space-y-1">
              {row.st.previousBalance !== 0 && <div className="flex justify-between"><span className="text-[#77756f]">Solde antérieur</span><span className="num">{eur(row.st.previousBalance, true)}</span></div>}
              {row.st.adjustments.map((a) => <div key={a.label} className="flex justify-between"><span className="text-[#77756f]">{a.label}</span><span className="num">{eur(a.amount, true)}</span></div>)}
              <div className="flex justify-between border-t border-[#18181b] pt-1.5 text-[13px] font-semibold text-[#18181b]"><span>Net versé</span><span className="num">{eur(row.st.net, true)}</span></div>
            </div>
            <div className="mt-10 border-t border-[#e8e4db] pt-3 text-center text-[9px] text-[#9a978f]">Document de démonstration — généré par LocMate à partir de données fictives.</div>
          </div>
        </div>
      )}
    </Modal>
  )
}
