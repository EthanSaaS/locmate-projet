import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, Database, FileSpreadsheet, GitMerge, Scale, Sparkles, UploadCloud, Wand2, CalendarClock, History } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { Badge, Button, Card, Checkbox, cn, DemoNote, Progress, Select, Spinner } from '../components/ui/primitives'
import { eur } from '../lib/format'
import { useStore } from '../store/store'

const STEPS = ['Source & bascule', 'Fichiers', 'Correspondance', 'Import & contrôles', 'Soldes d’ouverture', 'Validation']

const FILES = [
  { name: 'export_proprietaires.csv', type: 'Propriétaires', rows: 22, size: '18 Ko' },
  { name: 'export_locataires.csv', type: 'Locataires', rows: 93, size: '64 Ko' },
  { name: 'immeubles_lots.xlsx', type: 'Immeubles & lots', rows: 102, size: '212 Ko' },
  { name: 'baux_parametres.csv', type: 'Baux & paramètres financiers', rows: 93, size: '96 Ko' },
  { name: 'soldes_ouverture.xlsx', type: 'Soldes d’ouverture', rows: 116, size: '41 Ko' },
]

const MAPPING: Record<string, { src: string; sample: string; target: string; conf: number }[]> = {
  'Propriétaires': [
    { src: 'NOM_PROP', sample: 'FERRAND-ROSSI', target: 'Nom', conf: 99 },
    { src: 'PRENOM_PROP', sample: 'Isabelle', target: 'Prénom', conf: 99 },
    { src: 'TYPE_PERS', sample: 'PP', target: 'Type de personne', conf: 92 },
    { src: 'ADR1', sample: '14 rue Bellevue', target: 'Adresse', conf: 96 },
    { src: 'MAIL', sample: 'isabelle.ferrand-rossi@…', target: 'E-mail', conf: 99 },
    { src: 'IBAN_REV', sample: 'MC58 …', target: 'IBAN de reversement', conf: 97 },
    { src: 'TX_HONO', sample: '7,00', target: 'Taux d’honoraires (%)', conf: 88 },
    { src: 'CODE_MDT', sample: 'M-0101', target: '', conf: 0 },
  ],
  'Locataires': [
    { src: 'NOM_LOC', sample: 'LINDQVIST', target: 'Nom', conf: 99 },
    { src: 'PRENOM_LOC', sample: 'Anna', target: 'Prénom', conf: 99 },
    { src: 'DT_NAIS', sample: '14/03/1991', target: 'Date de naissance', conf: 95 },
    { src: 'TEL_PORT', sample: '+377 6 …', target: 'Téléphone', conf: 97 },
    { src: 'ASSUR_FIN', sample: '31/05/2027', target: 'Fin d’assurance habitation', conf: 84 },
  ],
  'Immeubles & lots': [
    { src: 'IMMEUBLE', sample: 'RES HELIOS', target: 'Immeuble', conf: 98 },
    { src: 'NUM_LOT', sample: '5B', target: 'Numéro de lot', conf: 99 },
    { src: 'ETAGE', sample: '5', target: 'Étage', conf: 99 },
    { src: 'SURF_HAB', sample: '38,00', target: 'Surface (m²)', conf: 97 },
    { src: 'NB_PCES', sample: '2', target: 'Nombre de pièces', conf: 96 },
    { src: 'SECTEUR', sample: 'L', target: 'Régime juridique', conf: 81 },
  ],
  'Baux & paramètres financiers': [
    { src: 'REF_BAIL', sample: 'B2024-118', target: 'Référence du bail', conf: 99 },
    { src: 'LOYER_HC', sample: '3 500,00', target: 'Loyer hors charges', conf: 98 },
    { src: 'PROV_CH', sample: '180,00', target: 'Provision sur charges', conf: 95 },
    { src: 'DG', sample: '10 500,00', target: 'Dépôt de garantie', conf: 93 },
    { src: 'DT_EFFET', sample: '01/06/2024', target: 'Date d’effet', conf: 98 },
    { src: 'JOUR_ECH', sample: '1', target: 'Jour d’échéance', conf: 90 },
  ],
  'Soldes d’ouverture': [
    { src: 'COMPTE', sample: '467-FERRAND', target: 'Compte', conf: 97 },
    { src: 'LIBELLE', sample: 'Ferrand-Rossi I.', target: 'Libellé', conf: 99 },
    { src: 'SOLDE_D', sample: '0,00', target: 'Solde débiteur', conf: 96 },
    { src: 'SOLDE_C', sample: '12 480,00', target: 'Solde créditeur', conf: 96 },
  ],
}
const TARGETS = ['', 'Référence du mandat', 'Nom', 'Prénom', 'Type de personne', 'Adresse', 'E-mail', 'IBAN de reversement', 'Taux d’honoraires (%)', 'Téléphone', 'Ignorer cette colonne']

const ANOMALIES = [
  { id: 'a1', icon: <GitMerge size={14} />, title: '2 propriétaires en doublon', sub: '« SCI ONDINE » et « S.C.I. Ondine » — même IBAN, même adresse', action: 'Fusionner' },
  { id: 'a2', icon: <AlertTriangle size={14} />, title: '1 IBAN invalide', sub: 'Propriétaire « Montero R. » — clé de contrôle incorrecte', action: 'Corriger' },
  { id: 'a3', icon: <AlertTriangle size={14} />, title: '1 lot sans propriétaire', sub: 'Le Port Lumière · lot 8B — présent dans les lots, absent des mandats', action: 'Affecter' },
  { id: 'a4', icon: <Wand2 size={14} />, title: '3 baux sans date de fin', sub: 'Date de fin calculée à partir de la date d’effet et de la durée', action: 'Accepter' },
]

const BALANCES = [
  { label: 'Comptes propriétaires (créditeurs)', n: 22, debit: 0, credit: 412380 },
  { label: 'Dépôts de garantie détenus', n: 91, debit: 0, credit: 878470 },
  { label: 'Comptes locataires (débiteurs)', n: 6, debit: 6200, credit: 0 },
  { label: 'Trésorerie — compte mandant', n: 1, debit: 1284650, credit: 0 },
]

export default function Migration() {
  const nav = useNavigate()
  const toast = useStore((s) => s.toast)
  const [step, setStep] = useState(0)
  const [source, setSource] = useState('lockimmo')
  const [mode, setMode] = useState<'bascule' | 'complet'>('bascule')
  const [uploaded, setUploaded] = useState<number>(0)
  const [mapTab, setMapTab] = useState('Propriétaires')
  const [mapping, setMapping] = useState(MAPPING)
  const [importP, setImportP] = useState<number[]>([0, 0, 0, 0])
  const [resolved, setResolved] = useState<string[]>([])
  const [balanceChecked, setBalanceChecked] = useState(false)
  const [accountantOk, setAccountantOk] = useState(false)
  const [activated, setActivated] = useState(false)

  useEffect(() => {
    if (step === 1 && uploaded === 0) {
      FILES.forEach((_, i) => setTimeout(() => setUploaded((u) => Math.max(u, i + 1)), 400 + i * 380))
    }
    if (step === 3 && importP[3] < 100) {
      let t = 0
      const id = setInterval(() => {
        t += 4
        setImportP([Math.min(100, t * 2.2), Math.min(100, Math.max(0, t * 1.8 - 20)), Math.min(100, Math.max(0, t * 1.6 - 40)), Math.min(100, Math.max(0, t * 1.5 - 60))])
        if (t >= 110) clearInterval(id)
      }, 60)
      return () => clearInterval(id)
    }
    if (step === 4 && !balanceChecked) setTimeout(() => setBalanceChecked(true), 1400)
  }, [step])

  const unmapped = Object.values(mapping).flat().filter((m) => !m.target).length
  const importDone = importP[3] >= 100
  const canNext = [true, uploaded === FILES.length, unmapped === 0, importDone && resolved.length === ANOMALIES.length, balanceChecked, false][step]
  const totalD = BALANCES.reduce((a, b) => a + b.debit, 0)
  const totalC = BALANCES.reduce((a, b) => a + b.credit, 0)

  return (
    <Page wide title="Migration des données" subtitle="Reprenez votre portefeuille depuis LOCKimmo ou un fichier Excel, sans ressaisie.">
      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        {/* Étapes */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <ol className="relative space-y-1">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button onClick={() => i < step && !activated && setStep(i)} className={cn('flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors', i === step ? 'bg-surface font-medium text-ink shadow-sm ring-1 ring-line' : i < step ? 'text-ink-2 hover:bg-sunken' : 'text-ink-4')}>
                  <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10.5px] font-semibold transition-colors', i < step || activated ? 'bg-accent text-accent-ink' : i === step ? 'bg-ink text-surface' : 'border border-line-strong')}>
                    {i < step || activated ? <Check size={11} strokeWidth={3} /> : i + 1}
                  </span>
                  {s}
                </button>
              </li>
            ))}
          </ol>
          <DemoNote className="mt-5">Fichiers et résultats fictifs. Une migration réelle exige la validation comptable des soldes et des écritures d’ouverture avant activation.</DemoNote>
        </div>

        <Card className="min-h-[560px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div key={activated ? 'done' : step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.22 }} className="p-6 md:p-8">
              {activated ? (
                <Activated onGo={() => nav('/')} />
              ) : (
                <>
                  {step === 0 && (
                    <>
                      <H title="D’où viennent vos données ?" sub="LocMate reconnaît les exports standards des principaux logiciels de gestion." />
                      <div className="grid gap-3 md:grid-cols-3">
                        {[
                          { id: 'lockimmo', t: 'Export LOCKimmo', d: 'Fichiers d’export standards, colonnes reconnues automatiquement', icon: <Database size={16} /> },
                          { id: 'excel', t: 'Excel / CSV', d: 'Vos tableaux de suivi, quel que soit leur format', icon: <FileSpreadsheet size={16} /> },
                          { id: 'autre', t: 'Autre logiciel', d: 'Accompagnement par notre équipe de reprise', icon: <Sparkles size={16} /> },
                        ].map((o) => (
                          <button key={o.id} onClick={() => setSource(o.id)} className={cn('rounded-xl border p-4 text-left transition', source === o.id ? 'border-accent bg-accent-soft/40 shadow-[0_0_0_3px_var(--accent-soft)]' : 'border-line hover:border-line-strong')}>
                            <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg', source === o.id ? 'bg-accent text-accent-ink' : 'bg-sunken text-ink-2')}>{o.icon}</span>
                            <div className="mt-3 text-[13.5px] font-semibold">{o.t}</div>
                            <div className="mt-0.5 text-[12px] text-ink-3">{o.d}</div>
                          </button>
                        ))}
                      </div>
                      <div className="mt-8 mb-3 text-[13px] font-semibold">Stratégie de reprise</div>
                      <div className="grid gap-3 md:grid-cols-2">
                        <button onClick={() => setMode('bascule')} className={cn('rounded-xl border p-4 text-left transition', mode === 'bascule' ? 'border-accent bg-accent-soft/40' : 'border-line hover:border-line-strong')}>
                          <div className="flex items-center gap-2 text-[13.5px] font-semibold"><CalendarClock size={15} /> Démarrage à une date de bascule <Badge tone="accent">Recommandé</Badge></div>
                          <div className="mt-1.5 text-[12.5px] text-ink-3">Reprise du référentiel (biens, mandats, baux) et des soldes d’ouverture au <b className="font-medium text-ink">31 décembre 2026</b>. L’historique reste consultable dans l’ancien logiciel.</div>
                        </button>
                        <button onClick={() => setMode('complet')} className={cn('rounded-xl border p-4 text-left transition', mode === 'complet' ? 'border-accent bg-accent-soft/40' : 'border-line hover:border-line-strong')}>
                          <div className="flex items-center gap-2 text-[13.5px] font-semibold"><History size={15} /> Reprise complète de l’historique</div>
                          <div className="mt-1.5 text-[12.5px] text-ink-3">Import des écritures passées en plus du référentiel. Plus long, nécessite un rapprochement comptable approfondi.</div>
                        </button>
                      </div>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <H title="Déposez vos fichiers d’export" sub="Démo : cinq fichiers fictifs sont chargés automatiquement." />
                      <div className="mb-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface-2 py-7 text-center">
                        <UploadCloud size={20} className="text-ink-3" />
                        <div className="mt-2 text-[13px] font-medium">Glissez vos fichiers ici</div>
                        <div className="text-[12px] text-ink-3">CSV, XLSX · jusqu’à 50 Mo par fichier</div>
                      </div>
                      <div className="space-y-2">
                        {FILES.map((f, i) => {
                          const done = uploaded > i
                          return (
                            <motion.div key={f.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: uploaded >= i ? 1 : 0.3, y: 0 }} className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-2.5">
                              <FileSpreadsheet size={16} className={done ? 'text-ok' : 'text-ink-3'} />
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-mono text-[12.5px]">{f.name}</div>
                                {done ? <div className="text-[11.5px] text-ink-3">{f.size} · {f.rows} lignes · détecté : <span className="text-ink-2">{f.type}</span></div> : <Progress value={uploaded === i ? 70 : 0} className="mt-1.5" />}
                              </div>
                              {done ? <Badge tone="ok" dot>Reconnu</Badge> : <Spinner className="text-ink-3" />}
                            </motion.div>
                          )
                        })}
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <H title="Correspondance des colonnes" sub="LocMate a associé automatiquement les colonnes. Vérifiez celles signalées." />
                      <div className="mb-4 flex flex-wrap gap-1.5">
                        {Object.keys(mapping).map((k) => {
                          const miss = mapping[k].filter((m) => !m.target).length
                          return (
                            <button key={k} onClick={() => setMapTab(k)} className={cn('flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] transition', mapTab === k ? 'border-ink bg-ink text-surface' : 'border-line text-ink-2 hover:border-line-strong')}>
                              {k}
                              {miss > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-warn" /> : <Check size={11} />}
                            </button>
                          )
                        })}
                      </div>
                      <div className="overflow-hidden rounded-xl border border-line">
                        <div className="grid grid-cols-[1fr_1fr_24px_1.3fr_70px] items-center gap-3 border-b border-line bg-surface-2 px-4 py-2 text-[11.5px] text-ink-3">
                          <span>Colonne source</span>
                          <span>Exemple</span>
                          <span />
                          <span>Champ LocMate</span>
                          <span className="text-right">Confiance</span>
                        </div>
                        {mapping[mapTab].map((m, i) => (
                          <div key={m.src} className={cn('grid grid-cols-[1fr_1fr_24px_1.3fr_70px] items-center gap-3 border-b border-line px-4 py-2 last:border-0', !m.target && 'bg-warn-soft/40')}>
                            <span className="font-mono text-[12px]">{m.src}</span>
                            <span className="truncate text-[12px] text-ink-3">{m.sample}</span>
                            <ArrowRight size={13} className="text-ink-4" />
                            <Select
                              value={m.target}
                              onChange={(e) => setMapping({ ...mapping, [mapTab]: mapping[mapTab].map((x, j) => (j === i ? { ...x, target: e.target.value, conf: e.target.value ? 100 : 0 } : x)) })}
                              className={cn('h-7 text-[12.5px]', !m.target && 'border-warn/50')}
                            >
                              {[...new Set([m.target, ...TARGETS])].map((t) => (
                                <option key={t} value={t}>{t || 'À associer…'}</option>
                              ))}
                            </Select>
                            <span className="text-right">{m.target ? <span className={cn('num text-[11.5px]', m.conf >= 90 ? 'text-ok' : 'text-warn')}>{m.conf} %</span> : <Badge tone="warn">À faire</Badge>}</span>
                          </div>
                        ))}
                      </div>
                      {unmapped > 0 && <p className="mt-3 text-[12px] text-warn">{unmapped} colonne à associer — astuce : « CODE_MDT » correspond à la référence du mandat.</p>}
                      <p className="mt-2 text-[12px] text-ink-3">Ces correspondances sont mémorisées pour les prochains imports de votre agence.</p>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <H title="Import et contrôles" sub="Les données sont importées dans un espace de préparation, isolé de la production." />
                      <div className="space-y-3">
                        {[
                          ['Propriétaires & mandats', 22],
                          ['Locataires', 93],
                          ['Immeubles & lots', 102],
                          ['Baux & paramètres financiers', 93],
                        ].map(([l, n], i) => (
                          <div key={l as string}>
                            <div className="mb-1 flex justify-between text-[12.5px]">
                              <span className={importP[i] >= 100 ? 'text-ink' : 'text-ink-2'}>{l}</span>
                              <span className="num text-ink-3">{Math.round(((n as number) * importP[i]) / 100)} / {n}</span>
                            </div>
                            <Progress value={importP[i]} tone={importP[i] >= 100 ? 'ok' : 'accent'} />
                          </div>
                        ))}
                      </div>
                      {importDone && (
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-7">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-[13px] font-semibold">Points à traiter avant validation</span>
                            <span className="text-[12px] text-ink-3">{resolved.length}/{ANOMALIES.length} résolus</span>
                          </div>
                          <div className="space-y-2">
                            {ANOMALIES.map((a) => {
                              const ok = resolved.includes(a.id)
                              return (
                                <motion.div layout key={a.id} className={cn('flex items-center gap-3 rounded-lg border px-3.5 py-2.5 transition', ok ? 'border-ok/25 bg-ok-soft/40' : 'border-line')}>
                                  <span className={cn('flex h-7 w-7 items-center justify-center rounded-md', ok ? 'bg-ok text-white' : 'bg-warn-soft text-warn')}>{ok ? <Check size={13} /> : a.icon}</span>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[13px] font-medium">{a.title}</div>
                                    <div className="truncate text-[12px] text-ink-3">{a.sub}</div>
                                  </div>
                                  {ok ? <Badge tone="ok">Résolu</Badge> : <Button size="sm" onClick={() => setResolved([...resolved, a.id])}>{a.action}</Button>}
                                </motion.div>
                              )
                            })}
                          </div>
                        </motion.div>
                      )}
                    </>
                  )}

                  {step === 4 && (
                    <>
                      <H title="Soldes d’ouverture au 31 décembre 2026" sub="LocMate contrôle l’équilibre entre la trésorerie mandant et les comptes de tiers." />
                      <div className="overflow-hidden rounded-xl border border-line">
                        <div className="grid grid-cols-[1fr_60px_130px_130px] gap-3 border-b border-line bg-surface-2 px-4 py-2 text-[11.5px] text-ink-3">
                          <span>Comptes</span>
                          <span className="text-right">Nb</span>
                          <span className="text-right">Débit</span>
                          <span className="text-right">Crédit</span>
                        </div>
                        {BALANCES.map((b) => (
                          <div key={b.label} className="grid grid-cols-[1fr_60px_130px_130px] gap-3 border-b border-line px-4 py-2.5 text-[13px]">
                            <span>{b.label}</span>
                            <span className="num text-right text-ink-3">{b.n}</span>
                            <span className="num text-right">{b.debit ? eur(b.debit, true) : '—'}</span>
                            <span className="num text-right">{b.credit ? eur(b.credit, true) : '—'}</span>
                          </div>
                        ))}
                        <div className="grid grid-cols-[1fr_60px_130px_130px] gap-3 bg-surface-2 px-4 py-2.5 text-[13px] font-semibold">
                          <span>Total</span>
                          <span />
                          <span className="num text-right">{eur(totalD, true)}</span>
                          <span className="num text-right">{eur(totalC, true)}</span>
                        </div>
                      </div>
                      <div className={cn('mt-4 flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-colors', balanceChecked ? 'border-ok/30 bg-ok-soft/50' : 'border-line')}>
                        {balanceChecked ? <Scale size={18} className="text-ok" /> : <Spinner className="text-accent" />}
                        <div className="flex-1">
                          <div className="text-[13px] font-medium">{balanceChecked ? 'Soldes équilibrés — écart : 0,00 €' : 'Contrôle d’équilibre en cours…'}</div>
                          <div className="text-[12px] text-ink-3">Trésorerie mandant = comptes propriétaires + dépôts de garantie − comptes locataires débiteurs</div>
                        </div>
                      </div>
                      <div className="mt-4 grid gap-2 text-[12.5px] md:grid-cols-3">
                        {['6 impayés repris dans les comptes locataires', '91 dépôts de garantie rattachés à leur bail', '22 soldes propriétaires reportés au 1er reversement'].map((t) => (
                          <div key={t} className="flex items-start gap-2 rounded-lg border border-line p-3">
                            <CheckCircle2 size={14} className="mt-[1px] shrink-0 text-ok" />
                            {t}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {step === 5 && (
                    <>
                      <H title="Validation de la migration" sub="Dernière vérification avant l’activation de LocMate pour votre agence." />
                      <div className="grid gap-3 md:grid-cols-4">
                        {[
                          ['22', 'propriétaires'],
                          ['96', 'lots · 6 immeubles'],
                          ['93', 'baux actifs'],
                          ['0,00 €', 'écart de soldes'],
                        ].map(([v, l]) => (
                          <div key={l} className="rounded-xl border border-line p-4">
                            <div className="num text-[22px] font-semibold tracking-[-0.02em]">{v}</div>
                            <div className="text-[12px] text-ink-3">{l}</div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-6 space-y-2">
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5 hover:bg-surface-2">
                          <Checkbox checked={accountantOk} onChange={setAccountantOk} />
                          <span>
                            <span className="block text-[13px] font-medium">Les soldes d’ouverture ont été validés par notre expert-comptable</span>
                            <span className="block text-[12px] text-ink-3">Obligatoire avant toute activation. Le rapport de reprise est joint automatiquement au dossier.</span>
                          </span>
                        </label>
                        <div className="flex items-start gap-3 rounded-xl border border-line p-3.5 text-[12.5px] text-ink-2">
                          <CalendarClock size={15} className="mt-[1px] text-accent" />
                          Activation au <b className="font-medium text-ink">1er janvier 2027</b>. Les appels de loyer de janvier seront générés par LocMate.
                        </div>
                      </div>
                      <Button
                        size="lg"
                        variant="accent"
                        className="mt-6"
                        disabled={!accountantOk}
                        icon={<Sparkles size={15} />}
                        onClick={() => {
                          setActivated(true)
                          toast({ title: 'Migration validée (simulation)', description: 'Votre agence est prête à démarrer sur LocMate.', tone: 'success' })
                        }}
                      >
                        Valider et activer
                      </Button>
                    </>
                  )}

                  <div className="mt-10 flex items-center justify-between border-t border-line pt-5">
                    <Button variant="ghost" icon={<ArrowLeft size={14} />} onClick={() => setStep(step - 1)} disabled={step === 0}>Retour</Button>
                    {step < 5 && (
                      <Button variant="primary" iconRight={<ArrowRight size={14} />} disabled={!canNext} onClick={() => setStep(step + 1)}>
                        Continuer
                      </Button>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </Card>
      </div>
    </Page>
  )
}

function H({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-[19px] font-semibold tracking-[-0.02em]">{title}</h2>
      <p className="mt-1 text-[13px] text-ink-3">{sub}</p>
    </div>
  )
}

function Activated({ onGo }: { onGo: () => void }) {
  return (
    <div className="relative flex flex-col items-center py-16 text-center">
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute top-24 h-1.5 w-1.5 rounded-full"
          style={{ background: ['var(--accent)', 'var(--brass)', 'var(--ok)'][i % 3] }}
          initial={{ opacity: 0, x: 0, y: 0 }}
          animate={{ opacity: [0, 1, 0], x: Math.cos((i / 18) * Math.PI * 2) * (90 + (i % 3) * 30), y: Math.sin((i / 18) * Math.PI * 2) * (60 + (i % 3) * 20) }}
          transition={{ duration: 1.4, delay: 0.15, ease: 'easeOut' }}
        />
      ))}
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-ink">
        <Check size={30} strokeWidth={2.5} />
      </motion.div>
      <h2 className="mt-6 text-[22px] font-semibold tracking-[-0.02em]">Bienvenue sur LocMate</h2>
      <p className="mt-2 max-w-md text-[13px] text-ink-3">Votre portefeuille a été repris sans ressaisie. Vos équipes peuvent commencer à travailler dès le 1er janvier 2027.</p>
      <Button className="mt-6" variant="primary" iconRight={<ArrowRight size={14} />} onClick={onGo}>Ouvrir le tableau de bord</Button>
    </div>
  )
}
