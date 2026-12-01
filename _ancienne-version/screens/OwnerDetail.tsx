import { motion } from 'motion/react'
import { ArrowUpRight, FileText, Mail, MapPin, Phone, Smartphone, Wallet, Building2, Landmark } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { FloorPlan } from '../components/ui/illustrations'
import { MonthlyBars, Ring } from '../components/ui/charts'
import { Avatar, Badge, Button, Card, CardHeader, cn, EmptyState, KeyValue, Tabs } from '../components/ui/primitives'
import { PERIOD } from '../data/seed'
import { ownerStatement, paidOf, r2 } from '../lib/finance'
import { eur, fmtDate, monthLabel, pct } from '../lib/format'
import { useStatementInput } from '../lib/selectors'
import { docStatusMeta, lotStatusMeta, revStatusMeta, regimeMeta } from '../lib/status'
import { useStore } from '../store/store'
import { StatementModal } from './Reversements'

type Tab = 'portefeuille' | 'finances' | 'documents' | 'historique'

export default function OwnerDetail() {
  const { ownerId } = useParams()
  const nav = useNavigate()
  const owner = useStore((s) => s.owners.find((o) => o.id === ownerId))
  const mandate = useStore((s) => s.mandates.find((m) => m.ownerId === ownerId))
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const tenants = useStore((s) => s.tenants)
  const echeances = useStore((s) => s.echeances)
  const documents = useStore((s) => s.documents)
  const events = useStore((s) => s.events)
  const rev = useStore((s) => s.reversements.find((r) => r.ownerId === ownerId))
  const input = useStatementInput()
  const [tab, setTab] = useState<Tab>('portefeuille')
  const [stmt, setStmt] = useState(false)

  const ol = lots.filter((l) => l.ownerId === ownerId)
  const monthly = useMemo(() => {
    return ['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'].map((p) => {
      const st = ownerStatement(input, ownerId!, p)
      return { label: monthLabel(p, true).split(' ')[0], a: st.rentCollected, b: r2(st.net - st.previousBalance - st.adjustmentsTotal) }
    })
  }, [input, ownerId])
  if (!owner || !mandate) return <Page><EmptyState title="Propriétaire introuvable" /></Page>
  const st = ownerStatement(input, owner.id, PERIOD)
  const occ = ol.filter((l) => l.status === 'loue' || l.status === 'preavis').length
  const ytd = monthly.reduce((a, m) => a + m.b, 0)
  const docs = documents.filter((d) => d.ownerId === owner.id)
  const evs = events.filter((e) => e.ownerId === owner.id || ol.some((l) => l.id === e.lotId)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30)

  return (
    <Page wide>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Avatar name={owner.name} hue={owner.hue} size={52} square={owner.kind === 'societe'} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-semibold tracking-[-0.022em]">{owner.name}</h1>
              {owner.portal && <Badge tone="accent" dot>Espace propriétaire actif</Badge>}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-3">
              {owner.kind === 'societe' && <span>Représentée par {owner.representative}</span>}
              <span className="flex items-center gap-1"><Mail size={12} /> {owner.email}</span>
              <span className="flex items-center gap-1"><Phone size={12} /> {owner.phone}</span>
              <span className="flex items-center gap-1"><MapPin size={12} /> {owner.address}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button icon={<FileText size={14} />} onClick={() => setStmt(true)}>Relevé d’octobre</Button>
          <Button variant="accent" icon={<Smartphone size={14} />} onClick={() => nav(`/portail/${owner.id}`)}>Voir son espace</Button>
        </div>
      </div>

      <Card className="mb-5 grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
        <div className="flex items-center gap-3 p-4">
          <Ring value={occ / ol.length} size={42}>
            <span className="num text-[10.5px] font-semibold">{Math.round((occ / ol.length) * 100)}%</span>
          </Ring>
          <div>
            <div className="text-[12px] text-ink-3">Occupation</div>
            <div className="text-[14px] font-semibold">{occ} / {ol.length} lots</div>
          </div>
        </div>
        <div className="p-4">
          <div className="text-[12px] text-ink-3">Loyers en place</div>
          <div className="num mt-1 text-[18px] font-semibold tracking-[-0.02em]">{eur(ol.filter((l) => l.tenantId).reduce((a, l) => a + l.rent, 0))}</div>
        </div>
        <div className="p-4">
          <div className="text-[12px] text-ink-3">Net reversé · 6 mois</div>
          <div className="num mt-1 text-[18px] font-semibold tracking-[-0.02em]">{eur(ytd)}</div>
        </div>
        <div className="p-4">
          <div className="text-[12px] text-ink-3">Net d’octobre</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="num text-[18px] font-semibold tracking-[-0.02em] text-accent">{eur(st.net)}</span>
            {rev && <Badge tone={revStatusMeta[rev.status].tone}>{revStatusMeta[rev.status].label}</Badge>}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <Tabs<Tab> className="mb-4" value={tab} onChange={setTab} tabs={[{ value: 'portefeuille', label: 'Portefeuille', count: ol.length }, { value: 'finances', label: 'Revenus' }, { value: 'documents', label: 'Documents', count: docs.length }, { value: 'historique', label: 'Historique' }]} />
          <motion.div key={tab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
            {tab === 'portefeuille' && (
              <div className="grid gap-3 md:grid-cols-2">
                {ol.map((l) => {
                  const b = buildings.find((x) => x.id === l.buildingId)!
                  const t = tenants.find((x) => x.id === l.tenantId)
                  const e = echeances.find((x) => x.lotId === l.id && x.period === PERIOD)
                  return (
                    <button key={l.id} onClick={() => nav(`/patrimoine/${l.id}`)} className="text-left">
                      <Card className="flex gap-3 p-3 transition hover:border-line-strong hover:shadow-md">
                        <div className="w-24 shrink-0 rounded-md border border-line bg-surface-2 p-1.5">
                          <FloorPlan seed={l.seed} rooms={l.rooms} labels={false} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[13px] font-medium">{b.name} · {l.number}</span>
                            <Badge tone={lotStatusMeta[l.status].tone} dot>{lotStatusMeta[l.status].label}</Badge>
                          </div>
                          <div className="truncate text-[12px] text-ink-3">{b.quartier} · {l.type} · {l.surface} m² · {regimeMeta[b.regime].short}</div>
                          <div className="mt-2 flex items-center justify-between text-[12px]">
                            <span className="truncate text-ink-2">{t ? `${t.firstName} ${t.lastName}` : 'Sans locataire'}</span>
                            <span className="num font-medium">{eur(l.rent)}</span>
                          </div>
                          {e && <div className={cn('mt-0.5 text-right text-[11px]', paidOf(e) >= e.rent + e.charges ? 'text-ok' : 'text-danger')}>{paidOf(e) >= e.rent + e.charges ? 'Octobre encaissé' : 'Octobre non soldé'}</div>}
                        </div>
                      </Card>
                    </button>
                  )
                })}
              </div>
            )}
            {tab === 'finances' && (
              <Card>
                <CardHeader title="Encaissé et net reversé" subtitle="Mai → octobre 2026" right={<div className="flex items-center gap-3 text-[11.5px] text-ink-3"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px] bg-line-strong" />Loyers encaissés</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-[2px] bg-accent" />Net reversé</span></div>} />
                <div className="px-4 pb-4"><MonthlyBars data={monthly} format={(n) => eur(n)} height={180} /></div>
              </Card>
            )}
            {tab === 'documents' && (
              <Card className="overflow-hidden">
                {docs.map((d) => (
                  <div key={d.id} className="flex items-center gap-3 border-b border-line px-4 py-2.5 last:border-0 hover:bg-surface-2">
                    <FileText size={15} className="text-ink-3" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium">{d.name}</div>
                      <div className="text-[11.5px] text-ink-3">{d.kind} · {fmtDate(d.date)}</div>
                    </div>
                    <Badge tone={docStatusMeta[d.status].tone}>{docStatusMeta[d.status].label}</Badge>
                  </div>
                ))}
              </Card>
            )}
            {tab === 'historique' && (
              <Card className="p-5">
                {evs.map((e) => (
                  <div key={e.id} className="flex gap-4 border-b border-line py-2 text-[12.5px] last:border-0">
                    <span className="num w-24 shrink-0 text-ink-3">{fmtDate(e.date)}</span>
                    <span className="flex-1">{e.label}</span>
                    <span className="text-ink-3">{e.actor}</span>
                  </div>
                ))}
              </Card>
            )}
          </motion.div>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader icon={<Landmark size={14} />} title="Mandat de gestion" subtitle={`${mandate.ref} · signé le ${fmtDate(mandate.signedAt)}`} />
            <div className="divide-y divide-line px-4 pb-3">
              <KeyValue label="Honoraires" value={`${pct(mandate.rate, mandate.rate % 1 ? 1 : 0)} TTC`} />
              <KeyValue label="Assiette" value={mandate.base === 'cc_encaisse' ? 'Charges comprises, encaissé' : 'Hors charges, encaissé'} />
              {mandate.fees.map((f) => <KeyValue key={f.label} label={f.label} value={f.unit === 'pct' ? `${f.amount} %` : `${f.amount} € / lot / mois`} />)}
              {mandate.cap && <KeyValue label="Plafond" value={`${eur(mandate.cap)} / lot / mois`} />}
              <KeyValue label="Reversement" value={`Le ${mandate.reversementDay} du mois`} />
              <KeyValue label="IBAN" value={<span className="font-mono text-[11.5px]">{owner.iban}</span>} />
            </div>
            {mandate.exceptions.length > 0 && (
              <div className="mx-4 mb-4 rounded-md bg-brass-soft px-3 py-2 text-[12px] text-brass">
                {mandate.exceptions.map((e) => <div key={e}>• {e}</div>)}
              </div>
            )}
            <div className="px-4 pb-4">
              <Button className="w-full" size="sm" onClick={() => nav('/parametres?tab=commissions')}>Modifier les règles</Button>
            </div>
          </Card>
          <Card>
            <CardHeader icon={<Wallet size={14} />} title="Compte propriétaire" subtitle="Octobre 2026" right={<button onClick={() => nav(`/finances/reversements?proprietaire=${owner.id}`)} className="flex items-center gap-1 text-[12px] font-medium text-ink-3 hover:text-ink">Détail <ArrowUpRight size={12} /></button>} />
            <div className="divide-y divide-line px-4 pb-3">
              <KeyValue label="Encaissé" value={eur(st.rentCollected, true)} mono />
              <KeyValue label="Honoraires" value={`− ${eur(st.commission, true)}`} mono />
              <KeyValue label="Frais & dépenses" value={`− ${eur(st.fees + st.expenses, true)}`} mono />
              {(st.previousBalance || st.adjustmentsTotal) !== 0 && <KeyValue label="Soldes & ajustements" value={eur(st.previousBalance + st.adjustmentsTotal, true)} mono />}
              <div className="flex items-center justify-between py-2 text-[13px] font-semibold">
                <span>Net</span>
                <span className="num text-accent">{eur(st.net, true)}</span>
              </div>
              <KeyValue label="Dépôts de garantie détenus" value={eur(st.depositsHeld)} mono />
            </div>
          </Card>
          <Card>
            <CardHeader icon={<Building2 size={14} />} title="Répartition" />
            <div className="space-y-2 px-4 pb-4 text-[12.5px]">
              {[...new Set(ol.map((l) => l.buildingId))].map((bid) => {
                const b = buildings.find((x) => x.id === bid)!
                const n = ol.filter((l) => l.buildingId === bid).length
                return (
                  <div key={bid} className="flex justify-between">
                    <span>{b.name}</span>
                    <span className="text-ink-3">{n} lot{n > 1 ? 's' : ''} · {b.quartier}</span>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
      <StatementModal ownerId={stmt ? owner.id : null} onClose={() => setStmt(false)} />
    </Page>
  )
}
