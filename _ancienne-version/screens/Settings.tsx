import { motion } from 'motion/react'
import { ArrowRight, Bot, Check, Plus, RotateCcw, Sparkles, Trash2, UserCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { Avatar, Badge, Button, Card, CardHeader, cn, DemoNote, Field, Input, KeyValue, Select, Switch, Tabs } from '../components/ui/primitives'
import { AGENCY } from '../data/seed'
import type { Mandate } from '../data/types'
import { baseLabels, r2 } from '../lib/finance'
import { eur, pct } from '../lib/format'
import { useStore } from '../store/store'

type Tab = 'commissions' | 'automatisations' | 'modeles' | 'agence' | 'equipe'

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) ?? 'commissions'
  const nav = useNavigate()
  return (
    <Page wide title="Paramètres" subtitle="Règles de calcul, automatisations, modèles et équipe — configurés une fois, appliqués partout.">
      <Tabs<Tab>
        className="mb-6"
        value={tab}
        onChange={(t) => setParams({ tab: t }, { replace: true })}
        tabs={[
          { value: 'commissions', label: 'Règles de commission' },
          { value: 'automatisations', label: 'Automatisations' },
          { value: 'modeles', label: 'Modèles de documents' },
          { value: 'agence', label: 'Agence' },
          { value: 'equipe', label: 'Équipe' },
        ]}
      />
      <motion.div key={tab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'commissions' && <Commissions />}
        {tab === 'automatisations' && <Automations />}
        {tab === 'modeles' && <Templates />}
        {tab === 'agence' && <Agency onMigrate={() => nav('/parametres/migration')} />}
        {tab === 'equipe' && <Team />}
      </motion.div>
    </Page>
  )
}

function Commissions() {
  const owners = useStore((s) => s.owners)
  const mandates = useStore((s) => s.mandates)
  const updateMandate = useStore((s) => s.updateMandate)
  const toast = useStore((s) => s.toast)
  const [id, setId] = useState('m1')
  const m = mandates.find((x) => x.id === id)!
  const [draft, setDraft] = useState<Mandate>(m)
  useEffect(() => setDraft(m), [id])
  const owner = owners.find((o) => o.id === m.ownerId)!
  const dirty = JSON.stringify(draft) !== JSON.stringify(m)

  // Exemple de calcul en direct
  const rent = 3500
  const charges = 180
  const base = draft.base === 'cc_encaisse' ? rent + charges : rent
  let com = r2((base * draft.rate) / 100)
  if (draft.cap && com > draft.cap) com = draft.cap
  const fees = draft.fees.reduce((a, f) => a + (f.unit === 'pct' ? r2(((rent + charges) * f.amount) / 100) : f.unit === 'mois_lot' ? f.amount : 0), 0)
  const net = r2(rent - com - fees)

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
      <Card>
        <CardHeader title="Règle du mandat" subtitle="Chaque mandat porte sa propre règle ; elle est réutilisée automatiquement chaque mois." right={<div className="w-72"><Select value={id} onChange={(e) => setId(e.target.value)}>{mandates.map((x) => <option key={x.id} value={x.id}>{x.ref} — {owners.find((o) => o.id === x.ownerId)?.name}</option>)}</Select></div>} />
        <div className="space-y-5 px-4 pb-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Taux d’honoraires (TTC)" hint="Glissez ou saisissez une valeur">
              <div className="flex items-center gap-3">
                <input type="range" min={3} max={10} step={0.5} value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: +e.target.value })} className="flex-1 accent-[var(--accent)]" />
                <div className="w-24"><Input type="number" step={0.5} value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: +e.target.value })} suffix="%" /></div>
              </div>
            </Field>
            <Field label="Assiette de calcul">
              <Select value={draft.base} onChange={(e) => setDraft({ ...draft, base: e.target.value as Mandate['base'] })}>
                {Object.entries(baseLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </Field>
            <Field label="Plafond par lot et par mois" hint="Laisser vide pour aucun plafond">
              <Input type="number" value={draft.cap ?? ''} onChange={(e) => setDraft({ ...draft, cap: e.target.value ? +e.target.value : undefined })} suffix="€" placeholder="Aucun" />
            </Field>
            <Field label="Jour de reversement">
              <Select value={draft.reversementDay} onChange={(e) => setDraft({ ...draft, reversementDay: +e.target.value })}>
                {[5, 10, 15, 20, 25].map((d) => <option key={d} value={d}>Le {d} du mois</option>)}
              </Select>
            </Field>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-ink-2">
              <span>Frais complémentaires</span>
              <Button size="xs" variant="ghost" icon={<Plus size={12} />} onClick={() => setDraft({ ...draft, fees: [...draft.fees, { label: 'Frais de tenue de compte', amount: 15, unit: 'mois_lot' }] })}>Ajouter</Button>
            </div>
            {draft.fees.length === 0 && <div className="rounded-lg border border-dashed border-line px-3 py-3 text-[12.5px] text-ink-3">Aucun frais complémentaire.</div>}
            <div className="space-y-2">
              {draft.fees.map((f, i) => (
                <div key={i} className="grid grid-cols-[1fr_110px_150px_32px] gap-2">
                  <Input value={f.label} onChange={(e) => setDraft({ ...draft, fees: draft.fees.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                  <Input type="number" value={f.amount} onChange={(e) => setDraft({ ...draft, fees: draft.fees.map((x, j) => (j === i ? { ...x, amount: +e.target.value } : x)) })} />
                  <Select value={f.unit} onChange={(e) => setDraft({ ...draft, fees: draft.fees.map((x, j) => (j === i ? { ...x, unit: e.target.value as typeof f.unit } : x)) })}>
                    <option value="mois_lot">€ / lot / mois</option>
                    <option value="pct">% de l’encaissé</option>
                    <option value="ponctuel">€ ponctuel</option>
                  </Select>
                  <button onClick={() => setDraft({ ...draft, fees: draft.fees.filter((_, j) => j !== i) })} className="flex h-8 items-center justify-center rounded-md text-ink-3 hover:bg-danger-soft hover:text-danger"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
          {m.exceptions.length > 0 && (
            <div className="rounded-lg bg-brass-soft px-3 py-2.5 text-[12px] text-brass">
              <div className="font-medium">Exceptions contractuelles</div>
              {m.exceptions.map((e) => <div key={e}>• {e}</div>)}
            </div>
          )}
          <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
            {dirty && <Button variant="ghost" icon={<RotateCcw size={13} />} onClick={() => setDraft(m)}>Annuler</Button>}
            <Button variant="primary" disabled={!dirty} icon={<Check size={13} />} onClick={() => (updateMandate(m.id, draft), toast({ title: 'Règle enregistrée', description: `Mandat ${m.ref} · commissions et reversements d’octobre recalculés.`, tone: 'success', action: { label: 'Voir le reversement', to: `/finances/reversements?proprietaire=${owner.id}` } }))}>
              Enregistrer et recalculer
            </Button>
          </div>
        </div>
      </Card>
      <div className="space-y-5">
        <Card className="overflow-hidden">
          <CardHeader title="Simulation en direct" subtitle="Exemple purement illustratif" />
          <div className="px-4 pb-4 text-[13px]">
            <KeyValue label="Loyer encaissé" value={eur(rent, true)} mono />
            <KeyValue label="Provision sur charges" value={`${eur(charges, true)} (non reversée)`} mono />
            <div className="my-1 h-px bg-line" />
            <KeyValue label={`Assiette · ${baseLabels[draft.base].toLowerCase()}`} value={eur(base, true)} mono />
            <KeyValue label={`Commission · ${pct(draft.rate, draft.rate % 1 ? 1 : 0)}`} value={<motion.span key={com} initial={{ color: 'var(--accent)' }} animate={{ color: 'var(--ink)' }}>− {eur(com, true)}</motion.span>} mono />
            {fees > 0 && <KeyValue label="Frais complémentaires" value={`− ${eur(fees, true)}`} mono />}
            <div className="mt-2 flex items-center justify-between border-t border-line-strong pt-2.5 font-semibold">
              <span>Net propriétaire</span>
              <motion.span key={net} initial={{ scale: 1.06 }} animate={{ scale: 1 }} className="num text-accent">{eur(net, true)}</motion.span>
            </div>
          </div>
        </Card>
        <DemoNote>Les règles de calcul (assiettes, imputations, TVA) sont paramétrables. Leur traitement comptable définitif sera validé avec un expert-comptable.</DemoNote>
      </div>
    </div>
  )
}

function Automations() {
  const automations = useStore((s) => s.automations)
  const toggle = useStore((s) => s.toggleAutomation)
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="divide-y divide-line">
        {automations.map((a) => (
          <div key={a.id} className="flex items-start gap-4 px-4 py-3.5">
            <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', a.enabled ? 'bg-accent-soft text-accent' : 'bg-sunken text-ink-4')}>
              {a.mode === 'auto' ? <Bot size={15} /> : <UserCheck size={15} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] font-medium">{a.label}</span>
                <Badge tone={a.mode === 'auto' ? 'neutral' : 'brass'}>{a.mode === 'auto' ? 'Automatique' : 'Validation requise'}</Badge>
              </div>
              <div className="mt-0.5 text-[12.5px] text-ink-3">{a.description}</div>
              <div className="mt-1.5 flex gap-4 text-[11.5px] text-ink-4">
                <span>{a.schedule}</span>
                <span>Dernière exécution : {a.lastRun}</span>
              </div>
            </div>
            <Switch checked={a.enabled} onChange={() => toggle(a.id)} />
          </div>
        ))}
      </Card>
      <Card className="h-fit p-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold"><Sparkles size={14} className="text-accent" /> Notre philosophie</div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-2">Le logiciel travaille en arrière-plan, vous supervisez. Les calculs financiers reposent sur un moteur déterministe et traçable — jamais sur une IA générative. L’IA n’intervient que pour lire des documents et aider à rédiger.</p>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-2">Tout ce qui sort de l’agence (relances, virements, envois) attend votre validation.</p>
      </Card>
    </div>
  )
}

function Templates() {
  const toast = useStore((s) => s.toast)
  const items = [
    ['Bail d’habitation — secteur libre', 'Modèle démo · 6 articles · 5 clauses optionnelles', 'brass', 'À valider'],
    ['Bail d’habitation — secteur protégé (loi n° 1.235)', 'Modèle démo · checklist spécifique', 'brass', 'À valider'],
    ['Avis d’échéance', 'Envoyé automatiquement selon le jour d’échéance', 'ok', 'Actif'],
    ['Quittance de loyer', 'Générée après règlement complet', 'ok', 'Actif'],
    ['Relance — rappel amiable', 'Niveau 1 · e-mail', 'ok', 'Actif'],
    ['Relance — relance formelle', 'Niveau 2 · e-mail', 'ok', 'Actif'],
    ['Mise en demeure', 'Niveau 3 · courrier · rédaction à valider', 'brass', 'À valider'],
    ['Relevé de gestion propriétaire', 'Mensuel · PDF + espace propriétaire', 'ok', 'Actif'],
    ['Compte-rendu de gestion trimestriel', 'Trimestriel', 'ok', 'Actif'],
  ] as const
  return (
    <Card className="divide-y divide-line">
      {items.map(([t, d, tone, s]) => (
        <div key={t} className="flex items-center gap-3 px-4 py-3">
          <span className="flex h-8 w-7 items-center justify-center rounded-[4px] border border-line bg-surface-2 text-[8.5px] font-semibold text-ink-3">DOC</span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium">{t}</div>
            <div className="text-[12px] text-ink-3">{d}</div>
          </div>
          <Badge tone={tone}>{s}</Badge>
          <Button size="sm" variant="ghost" onClick={() => toast({ title: 'Éditeur de modèles', description: 'Variables, clauses conditionnelles et versions — prévu dans le produit.', tone: 'default' })}>Modifier</Button>
        </div>
      ))}
    </Card>
  )
}

function Agency({ onMigrate }: { onMigrate: () => void }) {
  const resetDemo = useStore((s) => s.resetDemo)
  const toast = useStore((s) => s.toast)
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card>
        <CardHeader title="Identité de l’agence" />
        <div className="divide-y divide-line px-4 pb-3">
          <KeyValue label="Raison sociale" value={AGENCY.legal} />
          <KeyValue label="Adresse" value={AGENCY.address} />
          <KeyValue label="Carte professionnelle" value={AGENCY.carte} />
          <KeyValue label="Compte mandant" value="Banque démo ••• 4821" />
          <KeyValue label="TVA sur honoraires" value="20 %" />
          <KeyValue label="Dépôt de garantie par défaut" value="3 mois de loyer (modifiable par bail)" />
        </div>
      </Card>
      <div className="space-y-5">
        <Card className="p-4">
          <div className="text-[13.5px] font-semibold">Import & migration</div>
          <p className="mt-1 text-[12.5px] text-ink-3">Reprenez vos données depuis LOCKimmo ou des fichiers Excel, avec contrôle des soldes d’ouverture.</p>
          <Button className="mt-3" variant="primary" iconRight={<ArrowRight size={13} />} onClick={onMigrate}>Lancer l’assistant</Button>
        </Card>
        <Card className="p-4">
          <div className="text-[13.5px] font-semibold">Démonstration</div>
          <p className="mt-1 text-[12.5px] text-ink-3">Remettre toutes les données fictives dans leur état initial (paiements, relances, baux créés…).</p>
          <Button className="mt-3" icon={<RotateCcw size={13} />} onClick={() => (resetDemo(), toast({ title: 'Démo réinitialisée', tone: 'success' }))}>Réinitialiser la démo</Button>
        </Card>
      </div>
    </div>
  )
}

function Team() {
  return (
    <Card className="divide-y divide-line">
      {AGENCY.team.map((u) => (
        <div key={u.id} className="flex items-center gap-3 px-4 py-3">
          <Avatar name={u.name} hue={u.hue} size={32} />
          <div className="flex-1">
            <div className="text-[13px] font-medium">{u.name}</div>
            <div className="text-[12px] text-ink-3">{u.role}</div>
          </div>
          <Badge tone={u.role === 'Directrice' ? 'accent' : 'neutral'}>{u.role === 'Directrice' ? 'Administratrice' : u.role === 'Comptable mandant' ? 'Validation des virements' : 'Gestion'}</Badge>
        </div>
      ))}
    </Card>
  )
}
