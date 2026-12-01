import { Building2, FilePlus2, FileSignature, Plus, Receipt, UserPlus, UploadCloud } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/store'
import type { LotType } from '../../data/types'
import { Button, Field, Input, Select, Kbd } from '../ui/primitives'
import { Modal, Popover, MenuItem } from '../ui/overlay'

export function NewMenu() {
  const nav = useNavigate()
  const [modal, setModal] = useState<null | 'bien' | 'locataire' | 'document'>(null)
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) return
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey) document.getElementById('new-btn')?.click()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])
  return (
    <>
      <Popover
        align="right"
        width={264}
        trigger={({ toggle }) => (
          <Button id="new-btn" variant="primary" size="sm" icon={<Plus size={14} strokeWidth={2.2} />} onClick={toggle}>
            <span className="hidden sm:inline">Nouveau</span>
          </Button>
        )}
      >
        {(close) => (
          <div>
            <div className="px-2 pt-1.5 pb-1 text-[11px] font-medium tracking-[0.04em] text-ink-3 uppercase">Créer</div>
            <MenuItem icon={<FileSignature size={14} />} hint="Assisté" onClick={() => (close(), nav('/baux/nouveau'))}>
              Bail
            </MenuItem>
            <MenuItem icon={<Building2 size={14} />} onClick={() => (close(), setModal('bien'))}>
              Bien / lot
            </MenuItem>
            <MenuItem icon={<UserPlus size={14} />} onClick={() => (close(), setModal('locataire'))}>
              Locataire
            </MenuItem>
            <MenuItem icon={<Receipt size={14} />} onClick={() => (close(), nav('/finances/loyers?encaisser=1'))}>
              Encaissement
            </MenuItem>
            <MenuItem icon={<FilePlus2 size={14} />} onClick={() => (close(), setModal('document'))}>
              Document
            </MenuItem>
            <div className="mt-1 border-t border-line px-2 pt-2 pb-1 text-[11px] text-ink-3">
              Astuce : appuyez sur <Kbd>N</Kbd> depuis n’importe quel écran
            </div>
          </div>
        )}
      </Popover>
      <NewLotModal open={modal === 'bien'} onClose={() => setModal(null)} />
      <NewTenantModal open={modal === 'locataire'} onClose={() => setModal(null)} />
      <NewDocModal open={modal === 'document'} onClose={() => setModal(null)} />
    </>
  )
}

function NewLotModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const buildings = useStore((s) => s.buildings)
  const owners = useStore((s) => s.owners)
  const addLot = useStore((s) => s.addLot)
  const toast = useStore((s) => s.toast)
  const nav = useNavigate()
  const [f, setF] = useState({ buildingId: 'b-helios', number: '11A', floor: 11, type: '3 pièces' as LotType, surface: 78, rent: 7200, charges: 340, ownerId: 'o1' })
  const b = buildings.find((x) => x.id === f.buildingId)!
  const submit = () => {
    const id = addLot({ ...f, rooms: parseInt(f.type) || 1, tenantId: null, leaseId: null, status: 'vacant', annexes: [], view: 'Ville' })
    toast({ title: `Lot ${f.number} ajouté à ${b.name}`, description: 'Le bien est prêt à être mis en location.', tone: 'success', action: { label: 'Ouvrir la fiche', to: `/patrimoine/${id}` } })
    onClose()
    nav(`/patrimoine/${id}`)
  }
  return (
    <Modal open={open} onClose={onClose} title="Nouveau bien" subtitle="Ajoutez un lot à un immeuble existant." width={520} footer={<><Button variant="ghost" onClick={onClose}>Annuler</Button><Button variant="primary" onClick={submit}>Créer le lot</Button></>}>
      <div className="grid grid-cols-2 gap-3 px-5 pb-5">
        <Field label="Immeuble" className="col-span-2">
          <Select value={f.buildingId} onChange={(e) => setF({ ...f, buildingId: e.target.value })}>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} — {b.quartier}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Numéro de lot">
          <Input value={f.number} onChange={(e) => setF({ ...f, number: e.target.value })} />
        </Field>
        <Field label="Étage">
          <Input type="number" value={f.floor} onChange={(e) => setF({ ...f, floor: +e.target.value })} />
        </Field>
        <Field label="Typologie">
          <Select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as LotType })}>
            {['Studio', '2 pièces', '3 pièces', '4 pièces', '5 pièces', 'Penthouse'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
        <Field label="Surface">
          <Input type="number" value={f.surface} suffix="m²" onChange={(e) => setF({ ...f, surface: +e.target.value })} />
        </Field>
        <Field label="Loyer mensuel">
          <Input type="number" value={f.rent} suffix="€" onChange={(e) => setF({ ...f, rent: +e.target.value })} />
        </Field>
        <Field label="Provision sur charges">
          <Input type="number" value={f.charges} suffix="€" onChange={(e) => setF({ ...f, charges: +e.target.value })} />
        </Field>
        <Field label="Propriétaire" className="col-span-2" hint={`Régime de l’immeuble : ${b.regime === 'protege' ? 'secteur protégé (construit en ' + b.built + ')' : 'secteur libre'} — repris automatiquement.`}>
          <Select value={f.ownerId} onChange={(e) => setF({ ...f, ownerId: e.target.value })}>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  )
}

function NewTenantModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addTenant = useStore((s) => s.addTenant)
  const openTenant = useStore((s) => s.openTenant)
  const toast = useStore((s) => s.toast)
  const [f, setF] = useState({ civility: 'Mme' as 'M.' | 'Mme', firstName: '', lastName: '', email: '', phone: '' })
  const submit = () => {
    if (!f.lastName) return
    const id = addTenant({ ...f, birthDate: '1990-01-01', birthPlace: '—', nationality: '—', profession: '—', employer: '—', insuranceExpiry: '2027-10-01', lotId: null })
    toast({ title: `${f.civility} ${f.firstName} ${f.lastName} ajouté(e)`, description: 'Fiche locataire créée — dossier à compléter.', tone: 'success' })
    onClose()
    openTenant(id)
  }
  return (
    <Modal open={open} onClose={onClose} title="Nouveau locataire" subtitle="Astuce : lors de la création d’un bail, l’identité est extraite automatiquement de la pièce d’identité." width={480} footer={<><Button variant="ghost" onClick={onClose}>Annuler</Button><Button variant="primary" onClick={submit} disabled={!f.lastName}>Créer</Button></>}>
      <div className="grid grid-cols-6 gap-3 px-5 pb-5">
        <Field label="Civilité" className="col-span-2">
          <Select value={f.civility} onChange={(e) => setF({ ...f, civility: e.target.value as 'M.' | 'Mme' })}>
            <option>Mme</option>
            <option>M.</option>
          </Select>
        </Field>
        <Field label="Prénom" className="col-span-4">
          <Input autoFocus value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} placeholder="Prénom" />
        </Field>
        <Field label="Nom" className="col-span-6">
          <Input value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} placeholder="Nom de famille" />
        </Field>
        <Field label="E-mail" className="col-span-3">
          <Input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="nom@exemple.com" />
        </Field>
        <Field label="Téléphone" className="col-span-3">
          <Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="+377 …" />
        </Field>
      </div>
    </Modal>
  )
}

function NewDocModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addDocument = useStore((s) => s.addDocument)
  const toast = useStore((s) => s.toast)
  const [step, setStep] = useState<'drop' | 'analyse' | 'done'>('drop')
  useEffect(() => {
    if (open) setStep('drop')
  }, [open])
  const run = () => {
    setStep('analyse')
    setTimeout(() => setStep('done'), 1400)
  }
  const save = () => {
    addDocument({ name: 'Attestation assurance Lindqvist 2027', kind: 'Attestation assurance', lotId: 'helios-5B', date: '2026-10-15', size: '182 Ko', status: 'recu' })
    toast({ title: 'Document classé', description: 'Attestation rattachée au lot 5B — Résidence Hélios.', tone: 'success' })
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title="Ajouter un document" subtitle="LocMate reconnaît le type de document et propose son classement." width={480}>
      <div className="px-5 pb-5">
        {step === 'drop' && (
          <button onClick={run} className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface-2 py-10 text-center transition hover:border-accent/50 hover:bg-accent-soft/40">
            <UploadCloud size={22} className="text-ink-3" />
            <span className="mt-2 text-[13px] font-medium">Déposez un fichier ou cliquez</span>
            <span className="mt-0.5 text-[12px] text-ink-3">Démo : un fichier fictif « attestation_assurance.pdf » sera utilisé</span>
          </button>
        )}
        {step === 'analyse' && (
          <div className="rounded-xl border border-line p-4">
            <div className="text-[13px] font-medium">attestation_assurance.pdf</div>
            <div className="mt-3 space-y-2">
              <div className="shimmer h-2.5 w-3/4 rounded" />
              <div className="shimmer h-2.5 w-1/2 rounded" />
              <div className="shimmer h-2.5 w-2/3 rounded" />
            </div>
            <div className="mt-3 text-[12px] text-ink-3">Reconnaissance du type de document…</div>
          </div>
        )}
        {step === 'done' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-line p-3.5 text-[12.5px]">
              <div className="flex justify-between py-1"><span className="text-ink-3">Type détecté</span><span className="font-medium">Attestation d’assurance habitation</span></div>
              <div className="flex justify-between py-1"><span className="text-ink-3">Assuré</span><span>Mme Anna Lindqvist</span></div>
              <div className="flex justify-between py-1"><span className="text-ink-3">Rattachement proposé</span><span>Résidence Hélios · Lot 5B</span></div>
              <div className="flex justify-between py-1"><span className="text-ink-3">Validité</span><span>jusqu’au 31 mai 2027</span></div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Annuler</Button>
              <Button variant="primary" onClick={save}>Classer le document</Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
