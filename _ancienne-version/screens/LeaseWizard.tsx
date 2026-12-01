import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Briefcase, Building2, Check, CheckCircle2, Circle, Download, Eye, FileSignature, Landmark, Lock, Plus, ScanLine, Send, ShieldCheck, Sparkles, UploadCloud, UserRound, X, AlertTriangle, Scale } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { LeaseDocument, type LeaseDocData } from '../components/LeaseDocument'
import { Logo } from '../components/ui/illustrations'
import { Avatar, Badge, Button, Card, Checkbox, cn, DemoNote, Field, Input, Segmented, Select, Spinner } from '../components/ui/primitives'
import { addMonths, TODAY } from '../data/seed'
import type { Regime } from '../data/types'
import { eur, fmtDate, pct } from '../lib/format'
import { regimeMeta } from '../lib/status'
import { useStore } from '../store/store'

const steps = [
  { key: 'regime', label: 'Bien & régime' },
  { key: 'parties', label: 'Parties' },
  { key: 'conditions', label: 'Conditions' },
  { key: 'clauses', label: 'Clauses & contrôles' },
  { key: 'final', label: 'Finalisation' },
] as const

// Données extraites (fictives) de la pièce d'identité de démonstration
const OCR_FIELDS = [
  { key: 'lastName', label: 'Nom', value: 'MARCHESI', conf: 99.2 },
  { key: 'firstName', label: 'Prénom', value: 'Giulia', conf: 98.7 },
  { key: 'birthDate', label: 'Date de naissance', value: '1989-04-22', conf: 97.9 },
  { key: 'birthPlace', label: 'Lieu de naissance', value: 'Turin', conf: 94.1 },
  { key: 'nationality', label: 'Nationalité', value: 'Italienne', conf: 98.3 },
  { key: 'docNumber', label: 'N° du document', value: 'DM4X721K9', conf: 96.4 },
  { key: 'docExpiry', label: 'Valable jusqu’au', value: '2031-04-21', conf: 97.2 },
] as const
type OcrKey = (typeof OCR_FIELDS)[number]['key']

const CLAUSES: { id: string; title: string; body: string; regimes: Regime[]; when?: 'terrace' | 'parking' }[] = [
  { id: 'c1', title: 'Animaux domestiques', body: '[Clause d’exemple] La détention d’un animal domestique est admise sous réserve d’en informer le bailleur et de ne causer aucun trouble.', regimes: ['libre', 'protege'] },
  { id: 'c2', title: 'Entretien de la terrasse', body: '[Clause d’exemple] Le preneur assure l’entretien courant de la terrasse et des jardinières.', regimes: ['libre', 'protege'], when: 'terrace' },
  { id: 'c3', title: 'Emplacement de stationnement', body: '[Clause d’exemple] L’emplacement de stationnement est loué accessoirement au logement et suit son sort.', regimes: ['libre'], when: 'parking' },
  { id: 'c4', title: 'Occupation personnelle', body: '[Clause d’exemple] Les locaux sont occupés à titre de résidence principale par le preneur et sa famille.', regimes: ['libre', 'protege'] },
  { id: 'c5', title: 'Travaux d’aménagement', body: '[Clause d’exemple] Tous travaux de transformation sont soumis à l’accord écrit préalable du bailleur.', regimes: ['libre', 'protege'] },
  { id: 'c6', title: 'Justificatifs de situation du preneur', body: '[Clause d’exemple] Le preneur déclare remplir les conditions requises par le régime applicable et en a fourni les justificatifs.', regimes: ['protege'] },
]

export default function LeaseWizard() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  const lots = useStore((s) => s.lots)
  const buildings = useStore((s) => s.buildings)
  const owners = useStore((s) => s.owners)
  const mandates = useStore((s) => s.mandates)
  const createLease = useStore((s) => s.createLease)
  const toast = useStore((s) => s.toast)

  const selectable = lots.filter((l) => l.status === 'vacant' || l.status === 'preavis' || l.status === 'travaux')
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [lotId, setLotId] = useState(params.get('lot') ?? 'cap-7B')
  const lot = lots.find((l) => l.id === lotId)!
  const building = buildings.find((b) => b.id === lot.buildingId)!
  const owner = owners.find((o) => o.id === lot.ownerId)!
  const mandate = mandates.find((m) => m.ownerId === owner.id)!
  const [regime, setRegime] = useState<Regime | null>(null)

  // Parties
  const [ocrState, setOcrState] = useState<'idle' | 'scanning' | 'extracting' | 'done'>('idle')
  const [ocr, setOcr] = useState<Partial<Record<OcrKey, string>>>({})
  const [validated, setValidated] = useState<Partial<Record<OcrKey, boolean>>>({})
  const [civility, setCivility] = useState<'Mme' | 'M.'>('Mme')
  const [email, setEmail] = useState('')
  const [ownerChecked, setOwnerChecked] = useState(false)

  // Conditions
  const [rent, setRent] = useState(lot.rent)
  const [charges, setCharges] = useState(lot.charges)
  const [depositMonths, setDepositMonths] = useState<number | 'custom'>(3)
  const [depositCustom, setDepositCustom] = useState(lot.rent * 3)
  const [start, setStart] = useState('2026-11-01')
  const [months, setMonths] = useState(36)
  const [paymentDay, setPaymentDay] = useState(1)
  const [indexation, setIndexation] = useState<'aucune' | 'annuelle'>('annuelle')
  const [clauses, setClauses] = useState<string[]>([])
  const [assembling, setAssembling] = useState(false)
  const [checklist, setChecklist] = useState<Record<string, boolean>>({ c0: true, c1: true })
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [sendStep, setSendStep] = useState(0)
  const [createdLeaseRef, setCreatedLeaseRef] = useState('')
  const [mobilePreview, setMobilePreview] = useState(false)

  useEffect(() => {
    setRent(lot.rent)
    setCharges(lot.charges)
    setDepositCustom(lot.rent * 3)
    setRegime(null)
  }, [lotId])

  const deposit = depositMonths === 'custom' ? depositCustom : rent * depositMonths
  const recommended: Regime = building.regime
  const terrace = lot.view === 'Mer' || lot.type === 'Penthouse'
  const hasParking = lot.annexes.some((a) => a.startsWith('Parking'))
  const availableClauses = CLAUSES.filter((c) => regime && c.regimes.includes(regime) && (!c.when || (c.when === 'terrace' ? terrace : hasParking)))

  const docData: LeaseDocData = {
    regime,
    lot,
    building,
    owner: ownerChecked || step > 1 ? owner : step >= 1 ? owner : undefined,
    tenant: {
      civility: ocr.lastName ? civility : undefined,
      firstName: ocr.firstName,
      lastName: ocr.lastName,
      birthDate: ocr.birthDate,
      birthPlace: ocr.birthPlace,
      nationality: ocr.nationality,
      docNumber: ocr.docNumber,
    },
    start: step >= 2 ? start : undefined,
    months: step >= 2 ? months : undefined,
    rent: step >= 2 ? rent : undefined,
    charges: step >= 2 ? charges : undefined,
    deposit: step >= 2 ? deposit : undefined,
    paymentDay: step >= 2 ? paymentDay : undefined,
    indexation: step >= 2 ? (regime === 'libre' ? indexation : 'aucune') : undefined,
    clauses: CLAUSES.filter((c) => clauses.includes(c.id)),
  }

  const required: { label: string; ok: boolean; step: number }[] = [
    { label: 'Régime applicable', ok: !!regime, step: 0 },
    { label: 'Bailleur vérifié', ok: ownerChecked, step: 1 },
    { label: 'Identité du locataire', ok: !!ocr.lastName, step: 1 },
    { label: 'Champs OCR validés', ok: OCR_FIELDS.every((f) => validated[f.key]), step: 1 },
    { label: 'E-mail du locataire', ok: /.+@.+\..+/.test(email), step: 1 },
    { label: 'Loyer', ok: rent > 0, step: 2 },
    { label: 'Dépôt de garantie', ok: deposit > 0, step: 2 },
    { label: 'Date d’effet', ok: !!start, step: 2 },
  ]
  const done = required.filter((r) => r.ok).length
  const stepValid = [!!regime, ownerChecked && !!ocr.lastName && OCR_FIELDS.every((f) => validated[f.key]) && /.+@.+\..+/.test(email), rent > 0 && deposit > 0 && !!start, true, true]

  const go = (to: number) => {
    setDir(to > step ? 1 : -1)
    if (to === 3 && step < 3) {
      setAssembling(true)
      setTimeout(() => setAssembling(false), 1100)
    }
    setStep(to)
  }

  // Simulation OCR
  const runOcr = () => {
    setOcrState('scanning')
    setOcr({})
    setValidated({})
    setTimeout(() => {
      setOcrState('extracting')
      OCR_FIELDS.forEach((f, i) => setTimeout(() => setOcr((o) => ({ ...o, [f.key]: f.value })), 250 + i * 260))
      setTimeout(() => setOcrState('done'), 250 + OCR_FIELDS.length * 260 + 200)
    }, 1700)
  }
  const fillDemoEmail = () => setEmail('giulia.marchesi@exemple.com')

  const send = () => {
    setSendState('sending')
    setSendStep(0)
    ;[1, 2, 3, 4].forEach((s, i) => setTimeout(() => setSendStep(s), 650 * (i + 1)))
    setTimeout(() => {
      const id = createLease({
        lotId,
        regime: regime!,
        tenant: { civility, firstName: ocr.firstName!, lastName: ocr.lastName!.charAt(0) + ocr.lastName!.slice(1).toLowerCase(), email, phone: '+377 6 00 00 00 00', birthDate: ocr.birthDate!, birthPlace: ocr.birthPlace!, nationality: ocr.nationality!, profession: '—', employer: '—' },
        start,
        months,
        rent,
        charges,
        deposit,
        paymentDay,
        indexation: regime === 'libre' ? indexation : 'aucune',
      })
      const l = useStore.getState().leases.find((x) => x.id === id)!
      setCreatedLeaseRef(l.ref)
      setSendState('sent')
    }, 650 * 5)
  }

  const checklistItems = [
    'Contrat généré et relu',
    'Identités vérifiées (bailleur et preneur)',
    'Attestation d’assurance habitation à recevoir avant la remise des clés',
    'État des lieux d’entrée à planifier',
    'Encaissement du dépôt de garantie et du premier loyer',
    'Formalités d’enregistrement du bail (procédure à valider)',
    ...(regime === 'protege' ? ['Contrôle des conditions propres au secteur protégé (procédure à valider)', 'Formalités auprès de l’administration compétente (à valider)'] : []),
  ]

  return (
    <div className="flex h-full flex-col bg-bg">
      {/* Barre supérieure du mode focus */}
      <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-surface/80 px-4 backdrop-blur md:px-6">
        <button onClick={() => nav(-1)} className="flex h-8 w-8 items-center justify-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink">
          <X size={16} />
        </button>
        <div className="flex items-center gap-2.5">
          <Logo size={22} />
          <div className="leading-tight">
            <div className="text-[13px] font-semibold">Nouveau bail</div>
            <div className="text-[11.5px] text-ink-3">{building.name} · Lot {lot.number}</div>
          </div>
        </div>
        <Stepper step={step} valid={stepValid} onGo={(i) => (i <= step || stepValid.slice(0, i).every(Boolean)) && sendState === 'idle' && go(i)} />
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="ghost" className="lg:hidden" icon={<Eye size={14} />} onClick={() => setMobilePreview(true)}>Aperçu</Button>
          <Button size="sm" className="hidden sm:inline-flex" onClick={() => toast({ title: 'Brouillon enregistré', description: 'Vous pourrez reprendre ce bail depuis « Locations & baux ».', tone: 'success' })}>
            Enregistrer le brouillon
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Formulaire */}
        <div className="min-w-0 flex-1 overflow-y-auto lg:max-w-[620px] lg:border-r lg:border-line">
          <div className="mx-auto max-w-[560px] px-5 py-8 md:px-8">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div key={step} custom={dir} initial={{ opacity: 0, x: dir * 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -12 }} transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}>
                {step === 0 && (
                  <>
                    <StepTitle n={1} title="Bien et régime applicable" sub="Le régime choisi adapte le modèle, les champs, les contrôles, les clauses et les rappels." />
                    <Field label="Bien concerné" hint={`Propriétaire : ${owner.name} · Mandat ${mandate.ref}`}>
                      <Select value={lotId} onChange={(e) => setLotId(e.target.value)}>
                        {selectable.map((l) => {
                          const b = buildings.find((x) => x.id === l.buildingId)!
                          return (
                            <option key={l.id} value={l.id}>
                              {b.name} · Lot {l.number} — {l.type}, {l.surface} m² ({l.status === 'vacant' ? 'vacant' : l.status === 'preavis' ? 'préavis' : 'travaux'})
                            </option>
                          )
                        })}
                      </Select>
                    </Field>
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-[12.5px] text-ink-2">
                      <Sparkles size={14} className="shrink-0 text-accent" />
                      <span>
                        Immeuble construit en <b className="font-medium">{building.built}</b> — régime suggéré : <b className="font-medium">{regimeMeta[recommended].label}</b>.
                      </span>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      <RegimeCard
                        active={regime === 'libre'}
                        recommended={recommended === 'libre'}
                        icon={<Building2 size={16} />}
                        title="Secteur libre"
                        desc="Locaux non soumis à un régime spécifique."
                        bullets={['Révision de loyer paramétrable', 'Durée et dépôt selon paramètres agence', 'Clauses de la bibliothèque « libre »']}
                        onClick={() => setRegime('libre')}
                      />
                      <RegimeCard
                        active={regime === 'protege'}
                        recommended={recommended === 'protege'}
                        icon={<Landmark size={16} />}
                        title="Secteur protégé — loi n° 1.235"
                        desc="Locaux construits ou achevés avant le 1er septembre 1947."
                        bullets={['Contrôles d’éligibilité supplémentaires', 'Champs et pièces justificatives dédiés', 'Checklist administrative spécifique']}
                        onClick={() => setRegime('protege')}
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        {[
                          ['Bail mixte / professionnel', <Briefcase size={14} />],
                          ['Bail commercial', <Scale size={14} />],
                        ].map(([t, ic]) => (
                          <div key={t as string} className="flex items-center gap-2 rounded-xl border border-dashed border-line px-3 py-3 text-[12.5px] text-ink-3">
                            {ic}
                            <span className="flex-1">{t}</span>
                            <Lock size={12} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <DemoNote className="mt-5">Modèles et règles de démonstration. Les modèles définitifs de chaque régime seront validés par un professionnel du droit monégasque avant mise en production.</DemoNote>
                  </>
                )}

                {step === 1 && (
                  <>
                    <StepTitle n={2} title="Identification des parties" sub="Les données connues sont reprises automatiquement. Les pièces d’identité sont analysées puis vérifiées par vous." />

                    <div className="mb-2 text-[12px] font-medium text-ink-2">Bailleur</div>
                    <Card className={cn('p-3.5 transition-colors', ownerChecked && 'border-ok/30')}>
                      <div className="flex items-center gap-3">
                        <Avatar name={owner.name} hue={owner.hue} size={34} square={owner.kind === 'societe'} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-medium">{owner.name}</div>
                          <div className="text-[11.5px] text-ink-3">{owner.kind === 'societe' ? `Représentée par ${owner.representative} · ` : `${owner.nationality} · `}données issues du mandat {mandate.ref}</div>
                        </div>
                        {ownerChecked ? (
                          <Badge tone="ok" dot>Validé</Badge>
                        ) : (
                          <Button size="sm" variant="primary" onClick={() => setOwnerChecked(true)}>Confirmer</Button>
                        )}
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-line pt-2.5 text-[12px]">
                        <span className="text-ink-3">Adresse</span>
                        <span className="truncate text-right">{owner.address}</span>
                        <span className="text-ink-3">Pièce d’identité</span>
                        <span className="text-right text-ok">Vérifiée le {fmtDate(owner.since)}</span>
                        {owner.kind === 'societe' && (
                          <>
                            <span className="text-ink-3">Extrait RCI & pouvoirs</span>
                            <span className="text-right text-ok">Au dossier</span>
                          </>
                        )}
                      </div>
                    </Card>

                    <div className="mt-6 mb-2 flex items-center justify-between text-[12px] font-medium text-ink-2">
                      <span>Locataire</span>
                      {ocrState === 'done' && (
                        <button onClick={runOcr} className="text-[11.5px] font-normal text-ink-3 hover:text-ink">
                          Relancer l’analyse
                        </button>
                      )}
                    </div>

                    {ocrState === 'idle' ? (
                      <button onClick={runOcr} className="group flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface px-6 py-9 text-center transition hover:border-accent/50 hover:bg-accent-soft/30">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink-3 transition group-hover:border-accent/30 group-hover:text-accent">
                          <ScanLine size={20} />
                        </span>
                        <span className="mt-3 text-[13.5px] font-medium">Déposez la pièce d’identité du locataire</span>
                        <span className="mt-1 text-[12px] text-ink-3">Carte d’identité, passeport ou titre de séjour · PDF, JPG, PNG</span>
                        <span className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-[12.5px] font-medium text-surface">
                          <UploadCloud size={13} /> Utiliser une pièce de démonstration
                        </span>
                      </button>
                    ) : (
                      <div className="space-y-4">
                        <IdCard state={ocrState} ocr={ocr} />
                        <Card className="overflow-hidden">
                          <div className="flex items-center justify-between border-b border-line bg-surface-2 px-3.5 py-2">
                            <span className="flex items-center gap-2 text-[12px] font-medium">
                              {ocrState === 'done' ? <CheckCircle2 size={13} className="text-ok" /> : <Spinner className="text-accent" />}
                              {ocrState === 'scanning' ? 'Analyse du document…' : ocrState === 'extracting' ? 'Extraction des champs…' : `${OCR_FIELDS.length} champs extraits · à vérifier`}
                            </span>
                            {ocrState === 'done' && !OCR_FIELDS.every((f) => validated[f.key]) && (
                              <Button size="xs" variant="primary" onClick={() => setValidated(Object.fromEntries(OCR_FIELDS.map((f) => [f.key, true])))}>
                                Tout valider
                              </Button>
                            )}
                          </div>
                          <div className="divide-y divide-line">
                            {OCR_FIELDS.map((f) => {
                              const v = ocr[f.key]
                              const ok = validated[f.key]
                              return (
                                <div key={f.key} className="flex items-center gap-3 px-3.5 py-2">
                                  <span className="w-32 shrink-0 text-[12px] text-ink-3">{f.label}</span>
                                  <div className="min-w-0 flex-1">
                                    {v ? (
                                      <motion.input
                                        initial={{ opacity: 0, x: -4 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        value={f.key === 'birthDate' || f.key === 'docExpiry' ? v : v}
                                        type={f.key === 'birthDate' || f.key === 'docExpiry' ? 'date' : 'text'}
                                        onChange={(e) => {
                                          setOcr((o) => ({ ...o, [f.key]: e.target.value }))
                                          setValidated((x) => ({ ...x, [f.key]: false }))
                                        }}
                                        className="h-7 w-full rounded-md border border-transparent bg-transparent px-1.5 text-[13px] font-medium outline-none hover:border-line focus:border-accent/50 focus:bg-surface"
                                      />
                                    ) : (
                                      <div className="shimmer h-3.5 w-2/3 rounded" />
                                    )}
                                  </div>
                                  {v && <span className="num hidden text-[10.5px] text-ink-4 sm:inline">{f.conf.toLocaleString('fr-FR')} %</span>}
                                  {v &&
                                    (ok ? (
                                      <Badge tone="ok" dot>Validé</Badge>
                                    ) : (
                                      <button onClick={() => setValidated((x) => ({ ...x, [f.key]: true }))} className="group">
                                        <span className="group-hover:hidden"><Badge tone="warn" dot>À vérifier</Badge></span>
                                        <span className="hidden group-hover:inline"><Badge tone="ok"><Check size={11} /> Valider</Badge></span>
                                      </button>
                                    ))}
                                </div>
                              )
                            })}
                          </div>
                          {ocrState === 'done' && (
                            <div className="flex items-center gap-2 border-t border-line bg-ok-soft/50 px-3.5 py-2 text-[12px] text-ok">
                              <ShieldCheck size={13} /> Document en cours de validité · contrôles de cohérence réussis
                            </div>
                          )}
                        </Card>
                        {ocrState === 'done' && (
                          <div className="grid grid-cols-[110px_1fr] gap-3">
                            <Field label="Civilité">
                              <Select value={civility} onChange={(e) => setCivility(e.target.value as 'Mme' | 'M.')}>
                                <option>Mme</option>
                                <option>M.</option>
                              </Select>
                            </Field>
                            <Field label="E-mail (pour la signature électronique)" right={!email && <button onClick={fillDemoEmail} className="text-[11.5px] font-normal text-accent hover:underline">Exemple</button>}>
                              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="locataire@exemple.com" />
                            </Field>
                          </div>
                        )}
                        <DemoNote>Simulation : aucune pièce réelle n’est traitée. En production, l’extraction serait confiée à un service d’OCR spécialisé, avec conservation des pièces conforme à la réglementation monégasque sur les données personnelles.</DemoNote>
                      </div>
                    )}
                  </>
                )}

                {step === 2 && (
                  <>
                    <StepTitle n={3} title="Conditions locatives" sub="Pré-remplies à partir de la fiche du lot et des paramètres de l’agence. Modifiez librement : l’aperçu suit." />
                    <div className="grid grid-cols-2 gap-3.5">
                      <Field label="Loyer mensuel" hint={`Loyer de référence du lot : ${eur(lot.rent)}`}>
                        <Input type="number" value={rent} onChange={(e) => setRent(+e.target.value)} suffix="€" />
                      </Field>
                      <Field label="Provision sur charges" hint="Régularisation annuelle">
                        <Input type="number" value={charges} onChange={(e) => setCharges(+e.target.value)} suffix="€" />
                      </Field>
                      <Field label="Dépôt de garantie" className="col-span-2" hint="Valeur par défaut issue des paramètres de l’agence — à adapter selon le contrat et le régime.">
                        <div className="flex flex-wrap items-center gap-2">
                          <Segmented<string>
                            value={String(depositMonths)}
                            onChange={(v) => setDepositMonths(v === 'custom' ? 'custom' : +v)}
                            options={[
                              { value: '1', label: '1 mois' },
                              { value: '2', label: '2 mois' },
                              { value: '3', label: '3 mois' },
                              { value: 'custom', label: 'Montant libre' },
                            ]}
                          />
                          {depositMonths === 'custom' ? (
                            <div className="w-36">
                              <Input type="number" value={depositCustom} onChange={(e) => setDepositCustom(+e.target.value)} suffix="€" />
                            </div>
                          ) : (
                            <span className="num text-[13px] font-medium">{eur(deposit)}</span>
                          )}
                        </div>
                      </Field>
                      <Field label="Date d’entrée et d’effet">
                        <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
                      </Field>
                      <Field label="Durée">
                        <Select value={months} onChange={(e) => setMonths(+e.target.value)}>
                          <option value={12}>12 mois</option>
                          <option value={24}>24 mois</option>
                          <option value={36}>36 mois</option>
                          <option value={72}>72 mois</option>
                        </Select>
                      </Field>
                      <Field label="Échéance de paiement">
                        <Select value={paymentDay} onChange={(e) => setPaymentDay(+e.target.value)}>
                          <option value={1}>Le 1er du mois</option>
                          <option value={5}>Le 5 du mois</option>
                          <option value={10}>Le 10 du mois</option>
                        </Select>
                      </Field>
                      {regime === 'libre' ? (
                        <Field label="Révision du loyer">
                          <Select value={indexation} onChange={(e) => setIndexation(e.target.value as 'aucune' | 'annuelle')}>
                            <option value="annuelle">Annuelle (indice du modèle)</option>
                            <option value="aucune">Aucune</option>
                          </Select>
                        </Field>
                      ) : (
                        <Field label="Évolution du loyer">
                          <div className="flex h-8 items-center rounded-[7px] border border-line bg-sunken px-2.5 text-[12.5px] text-ink-3">Selon le régime protégé</div>
                        </Field>
                      )}
                    </div>

                    <Card className="mt-6 p-4">
                      <div className="text-[12px] font-medium text-ink-2">Calculé automatiquement</div>
                      <div className="mt-2.5 space-y-1.5 text-[12.5px]">
                        <Calc k="Fin du bail" v={fmtDate(addMonths(start, months), 'long')} />
                        <Calc k="Premier appel (loyer + charges + dépôt)" v={eur(rent + charges + deposit)} />
                        <Calc k={`Honoraires de gestion · mandat ${mandate.ref} (${pct(mandate.rate, mandate.rate % 1 ? 1 : 0)} TTC)`} v={`${eur(Math.round(((mandate.base === 'cc_encaisse' ? rent + charges : rent) * mandate.rate) / 100))} / mois`} />
                        <Calc k="Net estimé pour le propriétaire" v={`${eur(rent - Math.round(((mandate.base === 'cc_encaisse' ? rent + charges : rent) * mandate.rate) / 100))} / mois`} strong />
                        <Calc k="Rappels créés" v={`Révision, échéance (−6 mois), assurance, régularisation`} />
                      </div>
                      {mandate.exceptions.some((e) => e.includes(lot.number)) && (
                        <div className="mt-3 flex items-start gap-2 rounded-md bg-brass-soft px-2.5 py-2 text-[12px] text-brass">
                          <AlertTriangle size={13} className="mt-[1px] shrink-0" />
                          Exception du mandat détectée : {mandate.exceptions.find((e) => e.includes(lot.number))}
                        </div>
                      )}
                    </Card>
                  </>
                )}

                {step === 3 && (
                  <>
                    <StepTitle n={4} title="Clauses et contrôles" sub="Ajoutez uniquement des clauses autorisées pour ce régime. LocMate vérifie la cohérence du contrat." />
                    <div className="mb-2 text-[12px] font-medium text-ink-2">Bibliothèque de clauses · {regime && regimeMeta[regime].short}</div>
                    <div className="space-y-2">
                      {availableClauses.map((c) => {
                        const on = clauses.includes(c.id)
                        return (
                          <button key={c.id} onClick={() => setClauses(on ? clauses.filter((x) => x !== c.id) : [...clauses, c.id])} className={cn('flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition', on ? 'border-accent/40 bg-accent-soft/40' : 'border-line bg-surface hover:border-line-strong')}>
                            <span className={cn('mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition', on ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong text-ink-4')}>{on ? <Check size={12} strokeWidth={3} /> : <Plus size={12} />}</span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-medium">{c.title}</span>
                              <span className="mt-0.5 block text-[12px] leading-snug text-ink-3">{c.body}</span>
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    <div className="mt-6 mb-2 text-[12px] font-medium text-ink-2">Contrôles automatiques</div>
                    <Card className="divide-y divide-line">
                      {[
                        { ok: required.every((r) => r.ok), label: required.every((r) => r.ok) ? 'Tous les champs obligatoires sont renseignés' : `${required.length - done} champ(s) obligatoire(s) manquant(s)` },
                        { ok: start >= TODAY, label: `Date d’effet postérieure à aujourd’hui (${fmtDate(start)})` },
                        { ok: rent >= lot.rent * 0.8, label: rent >= lot.rent * 0.8 ? 'Loyer cohérent avec le loyer de référence du lot' : 'Loyer inférieur de plus de 20 % au loyer de référence' },
                        { ok: OCR_FIELDS.every((f) => validated[f.key]), label: 'Identité du preneur vérifiée par un gestionnaire' },
                        { ok: ocr.docExpiry ? ocr.docExpiry > start : false, label: 'Pièce d’identité valide à la date d’effet' },
                        { ok: regime === recommended, label: regime === recommended ? 'Régime cohérent avec la date de construction de l’immeuble' : 'Régime différent de celui suggéré pour cet immeuble — à justifier' },
                      ].map((c, i) => (
                        <div key={i} className="flex items-center gap-2.5 px-3.5 py-2.5 text-[12.5px]">
                          {c.ok ? <CheckCircle2 size={14} className="text-ok" /> : <AlertTriangle size={14} className="text-warn" />}
                          <span className={c.ok ? 'text-ink-2' : 'text-ink'}>{c.label}</span>
                        </div>
                      ))}
                    </Card>
                  </>
                )}

                {step === 4 && (
                  <>
                    {sendState !== 'sent' ? (
                      <>
                        <StepTitle n={5} title="Finalisation" sub="Relisez l’aperçu, téléchargez le PDF ou envoyez le bail en signature électronique." />
                        <div className="mb-2 text-[12px] font-medium text-ink-2">Checklist administrative · {regime && regimeMeta[regime].short}</div>
                        <Card className="divide-y divide-line">
                          {checklistItems.map((c, i) => (
                            <label key={c} className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-[12.5px] hover:bg-surface-2">
                              <Checkbox checked={!!checklist[`c${i}`]} onChange={(v) => setChecklist({ ...checklist, [`c${i}`]: v })} />
                              <span className={checklist[`c${i}`] ? 'text-ink-3 line-through decoration-ink-4' : 'text-ink'}>{c}</span>
                            </label>
                          ))}
                        </Card>
                        <p className="mt-2 text-[11.5px] text-ink-3">Les éléments non cochés deviennent des tâches dans « Gestion quotidienne », avec rappels.</p>

                        <div className="mt-6 mb-2 text-[12px] font-medium text-ink-2">Signataires</div>
                        <Card className="divide-y divide-line">
                          {[
                            { role: 'Preneur', name: `${civility} ${ocr.firstName ?? ''} ${ocr.lastName ?? ''}`, mail: email, s: 2 },
                            { role: 'Bailleur (par son mandataire)', name: 'Camille Rinaldi · Maison Albane', mail: 'c.rinaldi@maison-albane.exemple', s: 3 },
                          ].map((p) => (
                            <div key={p.role} className="flex items-center gap-3 px-3.5 py-2.5">
                              <UserRound size={14} className="text-ink-3" />
                              <div className="min-w-0 flex-1">
                                <div className="text-[12.5px] font-medium">{p.name}</div>
                                <div className="text-[11.5px] text-ink-3">{p.role} · {p.mail}</div>
                              </div>
                              {sendState === 'sending' && (sendStep >= p.s ? <Badge tone="ok" dot>Envoyé</Badge> : <Spinner className="text-ink-3" />)}
                            </div>
                          ))}
                        </Card>

                        {sendState === 'sending' && (
                          <div className="mt-4 space-y-1.5 text-[12.5px]">
                            {['Assemblage du PDF définitif', 'Création de l’enveloppe de signature', 'Envoi au preneur', 'Envoi au bailleur', 'Archivage et mise à jour du lot'].map((l, i) => (
                              <motion.div key={l} initial={{ opacity: 0 }} animate={{ opacity: sendStep >= i ? 1 : 0.35 }} className="flex items-center gap-2">
                                {sendStep > i ? <CheckCircle2 size={13} className="text-ok" /> : sendStep === i ? <Spinner className="text-accent" /> : <Circle size={13} className="text-ink-4" />}
                                {l}
                              </motion.div>
                            ))}
                          </div>
                        )}

                        <div className="mt-6 flex flex-wrap gap-2">
                          <Button size="lg" icon={<Download size={15} />} disabled={sendState === 'sending'} onClick={() => toast({ title: 'PDF téléchargé (simulation)', description: `Bail_${building.name.replace(/\s/g, '_')}_${lot.number}.pdf`, tone: 'success' })}>
                            Télécharger le PDF
                          </Button>
                          <Button size="lg" variant="accent" icon={<Send size={15} />} loading={sendState === 'sending'} disabled={!required.every((r) => r.ok)} onClick={send} className="flex-1">
                            Envoyer pour signature électronique
                          </Button>
                        </div>
                        {!required.every((r) => r.ok) && <p className="mt-2 text-[12px] text-warn">Complétez les champs obligatoires pour envoyer le bail.</p>}
                        <DemoNote className="mt-5">Aucun e-mail n’est envoyé : la signature électronique est simulée. En production, elle reposerait sur un prestataire de signature qualifié.</DemoNote>
                      </>
                    ) : (
                      <SentState refLabel={createdLeaseRef} onLot={() => nav(`/patrimoine/${lotId}?onglet=bail`)} onHome={() => nav('/')} tenant={`${civility} ${ocr.firstName} ${ocr.lastName}`} />
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {sendState !== 'sent' && (
              <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
                <Button variant="ghost" icon={<ArrowLeft size={14} />} onClick={() => go(step - 1)} disabled={step === 0 || sendState === 'sending'}>
                  Retour
                </Button>
                {step < 4 && (
                  <Button variant="primary" iconRight={<ArrowRight size={14} />} onClick={() => go(step + 1)} disabled={!stepValid[step]}>
                    {step === 2 ? 'Générer le contrat' : 'Continuer'}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Aperçu en direct */}
        <aside className={cn('min-w-0 flex-1 flex-col bg-sunken lg:flex', mobilePreview ? 'fixed inset-0 z-50 flex' : 'hidden')}>
          <div className="flex h-11 shrink-0 items-center gap-3 border-b border-line px-5 text-[12px]">
            <span className="flex items-center gap-1.5 font-medium text-ink-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              Aperçu en direct
            </span>
            <div className="ml-auto flex items-center gap-2 text-ink-3">
              <span className="num">{done}/{required.length} éléments</span>
              <div className="h-1 w-24 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(done / required.length) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} />
              </div>
            </div>
            {mobilePreview && (
              <button onClick={() => setMobilePreview(false)} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-surface">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="relative min-h-0 flex-1 overflow-y-auto px-6 py-8">
            <LeaseDocument d={docData} />
            <AnimatePresence>
              {assembling && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center bg-sunken/70 backdrop-blur-[3px]">
                  <motion.div initial={{ scale: 0.96, y: 6 }} animate={{ scale: 1, y: 0 }} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-lg">
                    <FileSignature size={16} className="text-accent" />
                    <div>
                      <div className="text-[13px] font-medium">Assemblage du contrat…</div>
                      <div className="text-[11.5px] text-ink-3">Modèle {regime && regimeMeta[regime].short.toLowerCase()} · {Object.keys(ocr).length + 9} champs insérés</div>
                    </div>
                    <Spinner className="text-accent" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {required.some((r) => !r.ok) && (
            <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-line bg-surface/70 px-5 py-2.5 text-[11.5px] backdrop-blur">
              <span className="mr-1 text-ink-3">À compléter :</span>
              {required
                .filter((r) => !r.ok)
                .map((r) => (
                  <button key={r.label} onClick={() => step >= r.step && go(r.step)} className="rounded-full border border-brass/30 bg-brass-soft px-2 py-0.5 text-brass hover:border-brass/60">
                    {r.label}
                  </button>
                ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

function Stepper({ step, valid, onGo }: { step: number; valid: boolean[]; onGo: (i: number) => void }) {
  return (
    <div className="hidden flex-1 items-center justify-center gap-1 md:flex">
      {steps.map((s, i) => {
        const state = i < step ? 'done' : i === step ? 'current' : 'todo'
        return (
          <div key={s.key} className="flex items-center gap-1">
            <button onClick={() => onGo(i)} className={cn('flex h-7 items-center gap-2 rounded-full px-2.5 text-[12px] font-medium transition-colors', state === 'current' ? 'bg-ink text-surface' : state === 'done' ? 'text-ink hover:bg-sunken' : 'text-ink-3 hover:bg-sunken')}>
              <span className={cn('flex h-4 w-4 items-center justify-center rounded-full text-[10px]', state === 'current' ? 'bg-surface/20' : state === 'done' ? 'bg-accent text-accent-ink' : 'border border-line-strong')}>
                {state === 'done' ? <Check size={10} strokeWidth={3} /> : i + 1}
              </span>
              <span className="hidden xl:inline">{s.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div className="relative h-px w-6 bg-line-strong">
                <motion.div className="absolute inset-y-0 left-0 bg-accent" animate={{ width: i < step ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
              </div>
            )}
          </div>
        )
      })}
      {valid && null}
    </div>
  )
}

function StepTitle({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <div className="mb-6">
      <div className="text-[11.5px] font-medium tracking-[0.04em] text-accent uppercase">Étape {n} sur 5</div>
      <h2 className="mt-1 text-[21px] font-semibold tracking-[-0.02em]">{title}</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-ink-3">{sub}</p>
    </div>
  )
}

function RegimeCard({ active, recommended, icon, title, desc, bullets, onClick }: { active: boolean; recommended: boolean; icon: ReactNode; title: string; desc: string; bullets: string[]; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn('relative w-full rounded-xl border p-4 text-left transition-all', active ? 'border-accent bg-accent-soft/40 shadow-[0_0_0_3px_var(--accent-soft)]' : 'border-line bg-surface hover:border-line-strong hover:shadow-sm')}>
      <div className="flex items-start gap-3">
        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition', active ? 'border-accent/30 bg-accent text-accent-ink' : 'border-line bg-surface-2 text-ink-2')}>{icon}</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-semibold">{title}</span>
            {recommended && <Badge tone="accent">Suggéré</Badge>}
          </div>
          <div className="mt-0.5 text-[12.5px] text-ink-3">{desc}</div>
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
            {bullets.map((b) => (
              <span key={b} className="flex items-center gap-1.5 text-[12px] text-ink-2">
                <Check size={11} className="text-accent" /> {b}
              </span>
            ))}
          </div>
        </div>
        <span className={cn('mt-1 flex h-4 w-4 items-center justify-center rounded-full border transition', active ? 'border-accent bg-accent' : 'border-line-strong')}>{active && <span className="h-1.5 w-1.5 rounded-full bg-accent-ink" />}</span>
      </div>
    </button>
  )
}

function Calc({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-ink-3">{k}</span>
      <motion.span key={v} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className={cn('num shrink-0 text-right', strong ? 'font-semibold text-accent' : 'text-ink')}>
        {v}
      </motion.span>
    </div>
  )
}

/** Pièce d'identité fictive (spécimen) avec animation de scan et zones détectées. */
function IdCard({ state, ocr }: { state: 'scanning' | 'extracting' | 'done' | 'idle'; ocr: Partial<Record<OcrKey, string>> }) {
  const Hl = ({ k, children, className }: { k: OcrKey; children: ReactNode; className?: string }) => (
    <div className={cn('relative', className)}>
      {children}
      {(state === 'extracting' || state === 'done') && ocr[k] && (
        <motion.span
          initial={{ opacity: 0, scale: 1.25 }}
          animate={{ opacity: state === 'done' ? 0.6 : 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
          className="pointer-events-none absolute -inset-x-1 -inset-y-[2px] rounded-[3px] border-[1.5px] border-[#2b6be0] bg-[#2b6be0]/10"
        />
      )}
    </div>
  )
  return (
    <div className="relative mx-auto aspect-[1.586] w-full max-w-[420px] overflow-hidden rounded-[14px] border border-black/10 bg-gradient-to-br from-[#eef1f8] via-[#f6f3ec] to-[#e8edf6] p-4 text-[#26324a] shadow-md select-none">
      <svg className="absolute inset-0 h-full w-full opacity-[0.18]" viewBox="0 0 400 252" preserveAspectRatio="none">
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M0 ${30 + i * 16} Q100 ${10 + i * 16} 200 ${30 + i * 16} T400 ${30 + i * 16}`} stroke="#5a74b0" strokeWidth="0.6" fill="none" />
        ))}
      </svg>
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[8px] font-semibold tracking-[0.18em]">PIÈCE D’IDENTITÉ</div>
          <div className="text-[7px] tracking-[0.12em] opacity-60">SPÉCIMEN DE DÉMONSTRATION</div>
        </div>
        <Hl k="docNumber" className="text-right text-[7px]">
          <span className="opacity-70">N° DU DOCUMENT</span>
          <div className="font-mono text-[10px] font-semibold tracking-wider">DM4X721K9</div>
        </Hl>
      </div>
      <div className="relative mt-2 flex gap-4">
        <div className="flex h-[96px] w-[76px] shrink-0 items-end justify-center overflow-hidden rounded-md bg-[#cfd5e2]">
          <svg viewBox="0 0 76 96" className="h-full w-full">
            <circle cx="38" cy="36" r="17" fill="#a7b2c8" />
            <path d="M8 96c2-22 15-33 30-33s28 11 30 33" fill="#a7b2c8" />
          </svg>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-[5px] text-[7px] leading-tight">
          <div className="col-span-2">
            <div className="opacity-60">NOM</div>
            <Hl k="lastName" className="inline-block"><div className="text-[11px] font-semibold">MARCHESI</div></Hl>
          </div>
          <div className="col-span-2">
            <div className="opacity-60">PRÉNOM(S)</div>
            <Hl k="firstName" className="inline-block"><div className="text-[10px] font-medium">Giulia</div></Hl>
          </div>
          <div>
            <div className="opacity-60">NÉE LE</div>
            <Hl k="birthDate" className="inline-block"><div className="text-[9px] font-medium">22.04.1989</div></Hl>
          </div>
          <div>
            <div className="opacity-60">À</div>
            <Hl k="birthPlace" className="inline-block"><div className="text-[9px] font-medium">Turin</div></Hl>
          </div>
          <div>
            <div className="opacity-60">NATIONALITÉ</div>
            <Hl k="nationality" className="inline-block"><div className="text-[9px] font-medium">Italienne</div></Hl>
          </div>
          <div>
            <div className="opacity-60">EXPIRE LE</div>
            <Hl k="docExpiry" className="inline-block"><div className="text-[9px] font-medium">21.04.2031</div></Hl>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-4 bottom-3 font-mono text-[8.5px] leading-[1.35] tracking-[0.12em] opacity-75">
        IDDEMO&lt;&lt;MARCHESI&lt;&lt;GIULIA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
        <br />
        DM4X721K9&lt;8904227F3104215&lt;&lt;SPECIMEN
      </div>
      {state === 'scanning' && (
        <>
          <div className="absolute inset-0 bg-accent/5" />
          <div className="absolute inset-x-0 top-0 h-[9%]" style={{ animation: 'scan 1.6s cubic-bezier(.4,0,.2,1) infinite' }}>
            <div className="h-full w-full bg-gradient-to-b from-transparent via-[#7c9cff]/40 to-transparent" />
            <div className="h-px w-full bg-[#2b6be0] shadow-[0_0_12px_2px_rgba(43,107,224,0.6)]" />
          </div>
          {['top-2 left-2 border-t-2 border-l-2', 'top-2 right-2 border-t-2 border-r-2', 'bottom-2 left-2 border-b-2 border-l-2', 'bottom-2 right-2 border-b-2 border-r-2'].map((c) => (
            <span key={c} className={cn('absolute h-4 w-4 rounded-[2px] border-[#2b6be0]', c)} />
          ))}
        </>
      )}
    </div>
  )
}

function SentState({ refLabel, onLot, onHome, tenant }: { refLabel: string; onLot: () => void; onHome: () => void; tenant: string }) {
  return (
    <div className="flex flex-col items-center pt-10 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} className="relative flex h-16 w-16 items-center justify-center rounded-full bg-ok text-white">
        <motion.span className="absolute inset-0 rounded-full border-2 border-ok" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 1.2, repeat: 1 }} />
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none">
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2, duration: 0.5 }} />
        </svg>
      </motion.div>
      <h2 className="mt-6 text-[22px] font-semibold tracking-[-0.02em]">Bail envoyé pour signature</h2>
      <p className="mt-2 max-w-sm text-[13px] text-ink-3">
        Le bail <b className="font-medium text-ink">{refLabel}</b> a été transmis à {tenant} et au bailleur. Vous serez notifié à chaque signature.
      </p>
      <Card className="mt-6 w-full max-w-sm divide-y divide-line text-left">
        {[
          ['Lot passé au statut', 'En signature'],
          ['Locataire créé', tenant],
          ['Document archivé', 'Documents du lot'],
          ['Tâches créées', 'État des lieux, assurance, dépôt'],
          ['Échéances générées', 'À la signature'],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between px-3.5 py-2 text-[12.5px]">
            <span className="flex items-center gap-2 text-ink-3"><Check size={12} className="text-ok" /> {k}</span>
            <span className="font-medium">{v}</span>
          </div>
        ))}
      </Card>
      <div className="mt-6 flex gap-2">
        <Button onClick={onHome}>Tableau de bord</Button>
        <Button variant="primary" onClick={onLot} iconRight={<ArrowRight size={14} />}>
          Ouvrir la fiche du bien
        </Button>
      </div>
    </div>
  )
}
