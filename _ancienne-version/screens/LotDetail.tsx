import { motion } from 'motion/react'
import { AlertTriangle, ArrowUpRight, CalendarCheck, Check, ChevronRight, Droplets, FileSignature, FileText, Hammer, MoreHorizontal, Pencil, Receipt, Send, Wallet, Bot, ClipboardCheck, BellRing } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { LeaseDocument } from '../components/LeaseDocument'
import { PaymentModal } from '../components/PaymentModal'
import { StatementBreakdown } from '../components/StatementBreakdown'
import { FloorPlan } from '../components/ui/illustrations'
import { MonthlyBars } from '../components/ui/charts'
import { Avatar, Badge, Button, Card, CardHeader, cn, EmptyState, Input, KeyValue, Progress, SectionLabel, Tabs } from '../components/ui/primitives'
import { MenuItem, Modal, Popover } from '../components/ui/overlay'
import { PERIOD, TODAY, daysBetween } from '../data/seed'
import { dueOf, lotStatement, paidOf, statusOf, totalOf } from '../lib/finance'
import { capitalize, eur, fmtDate, monthLabel, relDays } from '../lib/format'
import { useStatementInput } from '../lib/selectors'
import { docStatusMeta, echeanceStatusMeta, leaseStatusMeta, lotStatusMeta, regimeMeta } from '../lib/status'
import { useStore } from '../store/store'

type Tab = 'resume' | 'bail' | 'finances' | 'documents' | 'historique'

export default function LotDetail() {
  const { lotId } = useParams()
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const lot = useStore((s) => s.lots.find((l) => l.id === lotId))
  const b = useStore((s) => s.buildings.find((x) => x.id === lot?.buildingId))
  const owner = useStore((s) => s.owners.find((o) => o.id === lot?.ownerId))
  const tenant = useStore((s) => s.tenants.find((t) => t.id === lot?.tenantId))
  const lease = useStore((s) => s.leases.find((l) => l.id === lot?.leaseId))
  const mandate = useStore((s) => s.mandates.find((m) => m.ownerId === lot?.ownerId))
  const echeances = useStore((s) => s.echeances)
  const documents = useStore((s) => s.documents)
  const events = useStore((s) => s.events)
  const operations = useStore((s) => s.operations)
  const openTenant = useStore((s) => s.openTenant)
  const updateLot = useStore((s) => s.updateLot)
  const addEvent = useStore((s) => s.addEvent)
  const toast = useStore((s) => s.toast)
  const signLease = useStore((s) => s.signLease)
  const input = useStatementInput()
  const [payFor, setPayFor] = useState<string | null>(null)
  const [pdf, setPdf] = useState(false)
  const tab = (params.get('onglet') as Tab) ?? 'resume'
  const setTab = (t: Tab) => setParams(t === 'resume' ? {} : { onglet: t }, { replace: true })

  const mine = useMemo(() => echeances.filter((e) => e.lotId === lotId).sort((a, b) => b.period.localeCompare(a.period)), [echeances, lotId])
  if (!lot || !b || !owner) return <Page><EmptyState title="Lot introuvable" action={<Button onClick={() => nav('/patrimoine')}>Retour au patrimoine</Button>} /></Page>

  const st = lotStatement(input, lot, PERIOD)
  const docs = documents.filter((d) => d.lotId === lot.id)
  const evs = events.filter((e) => e.lotId === lot.id).sort((a, b) => b.date.localeCompare(a.date))
  const ops = operations.filter((o) => o.lotId === lot.id && o.status !== 'termine')
  const curE = mine.find((e) => e.period === PERIOD)
  const isVacant = lot.status === 'vacant'
  const leaseProgress = lease ? Math.min(100, Math.max(0, (daysBetween(lease.start, TODAY) / daysBetween(lease.start, lease.end)) * 100)) : 0
  const vacantSince = evs.find((e) => e.kind === 'bail' && e.label.startsWith('Fin de bail'))?.date

  const quick = (label: string, ev: string, kind: 'travaux' | 'document' | 'note' = 'note') => {
    addEvent({ date: TODAY, lotId: lot.id, kind, label: ev, actor: 'Camille Rinaldi' })
    toast({ title: label, description: 'Ajouté à l’historique du lot.', tone: 'success' })
  }

  const bars = mine
    .slice(0, 6)
    .reverse()
    .map((e) => ({ label: monthLabel(e.period, true).split(' ')[0], a: totalOf(e), b: paidOf(e) }))

  return (
    <Page wide>
      {/* En-tête */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="hidden h-[62px] w-[88px] shrink-0 overflow-hidden rounded-lg border border-line bg-surface p-1 shadow-sm sm:block">
            <FloorPlan seed={lot.seed} rooms={lot.rooms} labels={false} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] font-semibold tracking-[-0.022em]">
                {b.name} <span className="text-ink-3">·</span> Lot {lot.number}
              </h1>
              <Badge tone={lotStatusMeta[lot.status].tone} dot>{lotStatusMeta[lot.status].label}</Badge>
              <Badge tone={regimeMeta[b.regime].tone}>{regimeMeta[b.regime].label}</Badge>
            </div>
            <p className="mt-1 text-[13px] text-ink-3">
              {b.address} · {b.quartier} · {lot.floor}e étage · {lot.type} · {lot.surface} m² · vue {lot.view.toLowerCase()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {curE && dueOf(curE) > 0 && (
            <Button icon={<Receipt size={14} />} onClick={() => setPayFor(curE.id)}>
              Encaisser
            </Button>
          )}
          <Button variant={isVacant ? 'accent' : 'secondary'} icon={<FileSignature size={14} />} onClick={() => nav(`/baux/nouveau?lot=${lot.id}`)}>
            Générer un nouveau bail
          </Button>
          <Popover
            align="right"
            width={240}
            trigger={({ toggle }) => (
              <Button variant="secondary" onClick={toggle} className="w-8 px-0">
                <MoreHorizontal size={15} />
              </Button>
            )}
          >
            {(close) => (
              <>
                <MenuItem icon={<CalendarCheck size={14} />} onClick={() => (close(), quick('État des lieux planifié', 'État des lieux planifié — rendez-vous à confirmer', 'document'))}>Planifier un état des lieux</MenuItem>
                <MenuItem icon={<Droplets size={14} />} onClick={() => (close(), quick('Sinistre déclaré', 'Sinistre déclaré — dossier ouvert', 'travaux'))}>Déclarer un sinistre</MenuItem>
                <MenuItem icon={<Hammer size={14} />} onClick={() => (close(), quick('Demande de devis créée', 'Demande de devis envoyée à 3 artisans', 'travaux'))}>Demander des devis</MenuItem>
                <MenuItem icon={<FileText size={14} />} onClick={() => (close(), setTab('documents'))}>Documents du lot</MenuItem>
              </>
            )}
          </Popover>
        </div>
      </div>

      <Tabs<Tab>
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'resume', label: 'Résumé' },
          { value: 'bail', label: 'Bail' },
          { value: 'finances', label: 'Finances' },
          { value: 'documents', label: 'Documents', count: docs.length },
          { value: 'historique', label: 'Historique', count: evs.length },
        ]}
      />

      <motion.div key={tab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {tab === 'resume' && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-5">
              {isVacant && (
                <Card className="relative overflow-hidden border-accent/25 bg-accent-soft/40 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-[14px] font-semibold">Ce lot est disponible à la location</div>
                      <p className="mt-1 max-w-lg text-[12.5px] text-ink-2">
                        {vacantSince ? `Vacant depuis le ${fmtDate(vacantSince)} (${-daysBetween(TODAY, vacantSince)} jours). ` : ''}Toutes les informations du bien, du propriétaire et du mandat sont prêtes : le bail se prépare en quelques minutes.
                      </p>
                    </div>
                    <Button variant="accent" size="lg" icon={<FileSignature size={15} />} onClick={() => nav(`/baux/nouveau?lot=${lot.id}`)}>
                      Générer un nouveau bail
                    </Button>
                  </div>
                </Card>
              )}

              <Card className="grid overflow-hidden md:grid-cols-[1.1fr_1fr]">
                <div className="border-b border-line bg-surface-2 p-6 md:border-r md:border-b-0">
                  <FloorPlan seed={lot.seed} rooms={lot.rooms} terrace={lot.view === 'Mer' || lot.type === 'Penthouse'} animate />
                  <div className="mt-2 flex items-center justify-between text-[11px] text-ink-3">
                    <span>Plan indicatif</span>
                    <span>Échelle libre · {lot.surface} m²</span>
                  </div>
                </div>
                <div className="p-5">
                  <SectionLabel>Caractéristiques</SectionLabel>
                  <div className="mt-2 divide-y divide-line">
                    <KeyValue label="Immeuble" value={`${b.name} (${b.built})`} />
                    <KeyValue label="Typologie" value={lot.type === 'Studio' || lot.type === 'Penthouse' ? `${lot.type} · ${lot.rooms} pièce${lot.rooms > 1 ? 's' : ''}` : lot.type} />
                    <KeyValue label="Surface" value={`${lot.surface} m²`} mono />
                    <KeyValue label="Étage" value={`${lot.floor}e sur ${b.floors}`} />
                    <KeyValue label="Annexes" value={lot.annexes.length ? lot.annexes.join(' · ') : '—'} />
                    <EditableMoney label="Loyer de référence" value={lot.rent} onSave={(v) => (updateLot(lot.id, { rent: v }), addEvent({ date: TODAY, lotId: lot.id, kind: 'note', label: `Loyer de référence modifié : ${eur(v)}`, actor: 'Camille Rinaldi' }), toast({ title: 'Loyer de référence mis à jour', description: 'Appliqué au prochain bail. Le bail en cours n’est pas modifié.', tone: 'success' }))} />
                    <EditableMoney label="Provision sur charges" value={lot.charges} onSave={(v) => (updateLot(lot.id, { charges: v }), toast({ title: 'Provision sur charges mise à jour', tone: 'success' }))} />
                    <KeyValue label="Régime juridique" value={regimeMeta[b.regime].label} />
                    <KeyValue label="Syndic" value={b.syndic} />
                  </div>
                </div>
              </Card>

              <Card>
                <CardHeader title="Situation financière · octobre 2026" subtitle="Calcul déterministe à partir du mandat — dépliez chaque ligne pour voir le détail" right={<Button size="sm" variant="ghost" iconRight={<ArrowUpRight size={12} />} onClick={() => nav(`/finances/reversements?proprietaire=${owner.id}`)}>Reversement propriétaire</Button>} />
                <div className="grid gap-6 px-4 pb-4 lg:grid-cols-[1fr_260px]">
                  {lot.tenantId && curE ? <StatementBreakdown st={st} deposit={lease?.deposit} mandateRef={mandate?.ref} /> : <EmptyState title="Aucune échéance ce mois-ci" description="Le lot n’est pas encore loué." />}
                  <div>
                    <SectionLabel>6 derniers mois</SectionLabel>
                    <div className="mt-3">{bars.length ? <MonthlyBars data={bars} format={(n) => eur(n)} height={120} /> : <div className="py-10 text-center text-[12px] text-ink-3">Pas d’historique</div>}</div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="space-y-5">
              <Card>
                <CardHeader title="Parties" />
                <div className="space-y-1 px-2 pb-2">
                  <PartyRow label="Propriétaire" name={owner.name} sub={owner.kind === 'societe' ? `Représentée par ${owner.representative}` : owner.email} hue={owner.hue} square={owner.kind === 'societe'} onClick={() => nav(`/proprietaires/${owner.id}`)} />
                  {tenant ? (
                    <PartyRow label="Locataire" name={`${tenant.civility} ${tenant.firstName} ${tenant.lastName}`} sub={`${tenant.profession} · ${tenant.nationality}`} hue={tenant.hue} onClick={() => openTenant(tenant.id)} />
                  ) : (
                    <div className="rounded-lg border border-dashed border-line px-3 py-3 text-[12.5px] text-ink-3">Aucun locataire</div>
                  )}
                </div>
              </Card>

              {lease && (
                <Card>
                  <CardHeader title="Bail en cours" right={<Badge tone={leaseStatusMeta[lease.status].tone} dot>{leaseStatusMeta[lease.status].label}</Badge>} />
                  <div className="px-4 pb-4">
                    <div className="flex justify-between text-[12px] text-ink-3">
                      <span>{fmtDate(lease.start)}</span>
                      <span>{fmtDate(lease.end)}</span>
                    </div>
                    <Progress value={leaseProgress} className="mt-1.5" tone={lease.status === 'preavis' ? 'warn' : 'accent'} />
                    <div className="mt-1.5 text-[12px] text-ink-2">Échéance {relDays(lease.end)} · {lease.months} mois</div>
                    <div className="mt-3 divide-y divide-line">
                      <KeyValue label="Référence" value={lease.ref} />
                      <KeyValue label="Loyer + charges" value={`${eur(lease.rent)} + ${eur(lease.charges)}`} mono />
                      <KeyValue label="Dépôt de garantie" value={eur(lease.deposit)} mono />
                      <KeyValue label="Paiement" value={`Le ${lease.paymentDay} du mois`} />
                    </div>
                    {lease.status === 'signature' && (
                      <Button className="mt-3 w-full" variant="accent" icon={<Check size={14} />} onClick={() => (signLease(lease.id), toast({ title: 'Bail signé par toutes les parties', description: 'Le lot passe au statut « Loué ». Les échéances seront générées automatiquement.', tone: 'success' }))}>
                        Simuler la signature des parties
                      </Button>
                    )}
                    <Button className="mt-3 w-full" variant="secondary" onClick={() => setTab('bail')}>Voir le bail</Button>
                  </div>
                </Card>
              )}

              {mandate && (
                <Card>
                  <CardHeader title="Mandat de gestion" subtitle={mandate.ref} />
                  <div className="divide-y divide-line px-4 pb-3">
                    <KeyValue label="Honoraires" value={`${mandate.rate.toLocaleString('fr-FR')} % TTC`} />
                    <KeyValue label="Assiette" value={st.baseLabel} />
                    <KeyValue label="Reversement" value={`Le ${mandate.reversementDay} du mois`} />
                    {mandate.exceptions.map((e) => (
                      <div key={e} className="flex items-start gap-1.5 py-2 text-[12px] text-brass">
                        <AlertTriangle size={12} className="mt-[2px] shrink-0" />
                        {e}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {ops.length > 0 && (
                <Card>
                  <CardHeader title="Opérations en cours" />
                  <div className="px-2 pb-2">
                    {ops.map((o) => (
                      <button key={o.id} onClick={() => nav(`/gestion?op=${o.id}`)} className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left hover:bg-surface-2">
                        <Hammer size={13} className="text-ink-3" />
                        <span className="flex-1 truncate text-[12.5px]">{o.title}</span>
                        <ChevronRight size={13} className="text-ink-4" />
                      </button>
                    ))}
                  </div>
                </Card>
              )}

              <Card>
                <CardHeader title="Actions disponibles" />
                <div className="px-2 pb-2">
                  <ActionLink icon={<FileSignature size={14} />} label="Générer un nouveau bail" onClick={() => nav(`/baux/nouveau?lot=${lot.id}`)} />
                  {tenant && <ActionLink icon={<Send size={14} />} label="Envoyer la dernière quittance" onClick={() => quick('Quittance envoyée', `Quittance d’octobre renvoyée à ${tenant.firstName} ${tenant.lastName}`, 'document')} />}
                  {tenant && <ActionLink icon={<BellRing size={14} />} label="Demander l’attestation d’assurance" onClick={() => quick('Demande envoyée', 'Demande d’attestation d’assurance envoyée au locataire', 'document')} />}
                  <ActionLink icon={<ClipboardCheck size={14} />} label="Planifier un état des lieux" onClick={() => quick('État des lieux planifié', 'État des lieux planifié — rendez-vous à confirmer', 'document')} />
                  <ActionLink icon={<Wallet size={14} />} label="Voir le compte propriétaire" onClick={() => nav(`/proprietaires/${owner.id}`)} />
                </div>
              </Card>
            </div>
          </div>
        )}

        {tab === 'bail' && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
            {lease && tenant ? (
              <>
                <div className="rounded-xl border border-line bg-sunken p-6">
                  <LeaseDocument
                    d={{
                      ref: lease.ref,
                      regime: lease.regime,
                      lot,
                      building: b,
                      owner,
                      tenant: { ...tenant, docNumber: 'XXXXXX (masqué)' },
                      start: lease.start,
                      months: lease.months,
                      rent: lease.rent,
                      charges: lease.charges,
                      deposit: lease.deposit,
                      paymentDay: lease.paymentDay,
                      indexation: lease.indexation,
                      clauses: [],
                    }}
                  />
                </div>
                <div className="space-y-5">
                  <Card>
                    <CardHeader title="Synthèse du bail" right={<Badge tone={leaseStatusMeta[lease.status].tone} dot>{leaseStatusMeta[lease.status].label}</Badge>} />
                    <div className="divide-y divide-line px-4 pb-3">
                      <KeyValue label="Référence" value={lease.ref} />
                      <KeyValue label="Régime" value={regimeMeta[lease.regime].short} />
                      <KeyValue label="Début" value={fmtDate(lease.start, 'long')} />
                      <KeyValue label="Fin" value={fmtDate(lease.end, 'long')} />
                      <KeyValue label="Révision" value={lease.indexation === 'annuelle' ? 'Annuelle' : 'Aucune'} />
                      {lease.noticeDate && <KeyValue label="Préavis reçu le" value={fmtDate(lease.noticeDate)} />}
                    </div>
                  </Card>
                  <Card>
                    <CardHeader title="Rappels automatiques" subtitle="Générés selon le régime du bail" />
                    <div className="space-y-2 px-4 pb-4 text-[12.5px]">
                      {[
                        ['Révision annuelle du loyer', lease.indexation === 'annuelle' ? `Chaque ${capitalize(monthLabel(lease.start.slice(0, 7)).split(' ')[0])}` : 'Non applicable'],
                        ['Échéance du bail', `${fmtDate(lease.end)} · alerte 6 mois avant`],
                        ['Attestation d’assurance', `Contrôle annuel · ${fmtDate(tenant.insuranceExpiry)}`],
                        ['Régularisation des charges', 'Chaque année au 31 mars'],
                      ].map(([a, v]) => (
                        <div key={a} className="flex items-start gap-2">
                          <Bot size={13} className="mt-[2px] text-accent" />
                          <div>
                            <div className="text-ink">{a}</div>
                            <div className="text-[12px] text-ink-3">{v}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                  <Button className="w-full" icon={<FileText size={14} />} onClick={() => setPdf(true)}>Télécharger le PDF</Button>
                </div>
              </>
            ) : (
              <Card className="xl:col-span-2">
                <EmptyState icon={<FileSignature size={18} />} title="Aucun bail en cours" description="Générez un bail à partir des données du lot, du propriétaire et du mandat." action={<Button variant="accent" onClick={() => nav(`/baux/nouveau?lot=${lot.id}`)}>Générer un nouveau bail</Button>} />
              </Card>
            )}
          </div>
        )}

        {tab === 'finances' && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
            <Card className="overflow-hidden">
              <CardHeader title="Échéances et règlements" subtitle="Mai → octobre 2026" />
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-y border-line bg-surface-2 text-left text-[11.5px] text-ink-3">
                    <th className="h-8 pl-4 font-medium">Période</th>
                    <th className="font-medium">Exigible le</th>
                    <th className="text-right font-medium">Appelé</th>
                    <th className="text-right font-medium">Réglé</th>
                    <th className="text-right font-medium">Reste dû</th>
                    <th className="pr-4 text-right font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {mine.map((e) => {
                    const s = statusOf(e)
                    return (
                      <tr key={e.id} className="border-b border-line last:border-0 hover:bg-surface-2">
                        <td className="py-2.5 pl-4">{capitalize(monthLabel(e.period))}</td>
                        <td className="num text-ink-2">{fmtDate(e.due)}</td>
                        <td className="num text-right text-ink-2">{eur(totalOf(e), true)}</td>
                        <td className="num text-right">{eur(paidOf(e), true)}</td>
                        <td className={cn('num text-right', dueOf(e) > 0 ? 'text-danger' : 'text-ink-4')}>{dueOf(e) > 0 ? eur(dueOf(e), true) : '—'}</td>
                        <td className="pr-4 text-right">
                          {dueOf(e) > 0 && e.due <= TODAY ? (
                            <button onClick={() => setPayFor(e.id)} className="group inline-flex items-center gap-1.5">
                              <Badge tone={echeanceStatusMeta[s].tone}>{echeanceStatusMeta[s].label}</Badge>
                              <span className="text-[11.5px] font-medium text-accent opacity-0 group-hover:opacity-100">Encaisser</span>
                            </button>
                          ) : (
                            <Badge tone={echeanceStatusMeta[s].tone}>{echeanceStatusMeta[s].label}</Badge>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                  {mine.length === 0 && (
                    <tr>
                      <td colSpan={6}><EmptyState title="Aucune échéance" /></td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Card>
            <Card>
              <CardHeader title="Décomposition d’octobre" subtitle="Du loyer encaissé au net propriétaire" />
              <div className="px-4 pb-4">{curE ? <StatementBreakdown st={st} deposit={lease?.deposit} mandateRef={mandate?.ref} /> : <EmptyState title="Rien à reverser" />}</div>
            </Card>
          </div>
        )}

        {tab === 'documents' && (
          <Card className="overflow-hidden">
            {docs.length === 0 ? (
              <EmptyState icon={<FileText size={18} />} title="Aucun document" />
            ) : (
              docs.map((d) => (
                <div key={d.id} className="flex items-center gap-3 border-b border-line px-4 py-2.5 last:border-0 hover:bg-surface-2">
                  <span className="flex h-8 w-7 items-center justify-center rounded-[4px] border border-line bg-surface-2 text-[8.5px] font-semibold text-ink-3">PDF</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium">{d.name}</div>
                    <div className="text-[11.5px] text-ink-3">{d.kind} · {fmtDate(d.date)} · {d.size}</div>
                  </div>
                  <Badge tone={docStatusMeta[d.status].tone}>{docStatusMeta[d.status].label}</Badge>
                </div>
              ))
            )}
          </Card>
        )}

        {tab === 'historique' && (
          <Card className="p-5">
            <ol className="relative">
              <span className="absolute top-2 bottom-2 left-[7px] w-px bg-line" />
              {evs.map((e, i) => (
                <motion.li key={e.id} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="relative flex gap-4 pb-5 last:pb-0">
                  <span className={cn('relative z-10 mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-surface', { bail: 'bg-accent', paiement: 'bg-ok', relance: 'bg-danger', document: 'bg-ink-3', travaux: 'bg-info', systeme: 'bg-brass', reversement: 'bg-accent', note: 'bg-ink-4' }[e.kind])} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] text-ink">{e.label}</div>
                    <div className="text-[11.5px] text-ink-3">{fmtDate(e.date, 'long')} · {e.actor}</div>
                  </div>
                </motion.li>
              ))}
            </ol>
          </Card>
        )}
      </motion.div>

      <PaymentModal echeanceId={payFor} onClose={() => setPayFor(null)} />
      <PdfModal open={pdf} onClose={() => setPdf(false)} name={lease ? `${lease.ref}.pdf` : ''} />
    </Page>
  )
}

export function PdfModal({ open, onClose, name }: { open: boolean; onClose: () => void; name: string }) {
  const toast = useStore((s) => s.toast)
  return (
    <Modal open={open} onClose={onClose} title="Exporter en PDF" subtitle="Démo : le fichier n’est pas réellement produit." width={420} footer={<><Button variant="ghost" onClick={onClose}>Fermer</Button><Button variant="primary" onClick={() => (onClose(), toast({ title: `${name} prêt`, description: 'Téléchargement simulé — PDF/A, signé numériquement en production.', tone: 'success' }))}>Télécharger</Button></>}>
      <div className="px-5 pb-5 text-[12.5px] text-ink-2">
        Le document sera exporté au format PDF/A avec la référence <b className="font-medium">{name}</b>, horodaté et archivé dans les documents du lot.
      </div>
    </Modal>
  )
}

function PartyRow({ label, name, sub, hue, square, onClick }: { label: string; name: string; sub: string; hue: number; square?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-surface-2">
      <Avatar name={name} hue={hue} size={32} square={square} />
      <div className="min-w-0 flex-1">
        <div className="text-[11px] text-ink-3">{label}</div>
        <div className="truncate text-[13px] font-medium">{name}</div>
        <div className="truncate text-[11.5px] text-ink-3">{sub}</div>
      </div>
      <ChevronRight size={14} className="text-ink-4 transition group-hover:translate-x-0.5 group-hover:text-ink-2" />
    </button>
  )
}

function ActionLink({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[13px] text-ink-2 hover:bg-surface-2 hover:text-ink">
      <span className="text-ink-3 group-hover:text-ink-2">{icon}</span>
      <span className="flex-1">{label}</span>
      <ChevronRight size={13} className="text-ink-4 opacity-0 transition group-hover:opacity-100" />
    </button>
  )
}

function EditableMoney({ label, value, onSave }: { label: string; value: number; onSave: (v: number) => void }) {
  const [edit, setEdit] = useState(false)
  const [v, setV] = useState(value)
  return (
    <div className="group flex items-center justify-between gap-4 py-1.5">
      <span className="text-[12.5px] text-ink-3">{label}</span>
      {edit ? (
        <form
          className="flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            onSave(v)
            setEdit(false)
          }}
        >
          <Input autoFocus type="number" value={v} onChange={(e) => setV(+e.target.value)} className="h-7 w-28 text-right" suffix="€" onKeyDown={(e) => e.key === 'Escape' && setEdit(false)} />
          <Button size="xs" variant="primary" type="submit">OK</Button>
        </form>
      ) : (
        <button onClick={() => (setV(value), setEdit(true))} className="num flex items-center gap-1.5 rounded px-1 text-[13px] hover:bg-sunken">
          {eur(value)}
          <Pencil size={11} className="text-ink-4 opacity-0 group-hover:opacity-100" />
        </button>
      )}
    </div>
  )
}
