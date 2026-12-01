import { useEffect, useState } from 'react'
import { TODAY } from '../data/seed'
import type { Payment } from '../data/types'
import { dueOf, totalOf } from '../lib/finance'
import { eur, monthLabel } from '../lib/format'
import { useStore } from '../store/store'
import { Button, Field, Input, Segmented } from './ui/primitives'
import { Modal } from './ui/overlay'

export function PaymentModal({ echeanceId, onClose }: { echeanceId: string | null; onClose: () => void }) {
  const e = useStore((s) => s.echeances.find((x) => x.id === echeanceId))
  const t = useStore((s) => s.tenants.find((x) => x.id === e?.tenantId))
  const record = useStore((s) => s.recordPayment)
  const toast = useStore((s) => s.toast)
  const [amount, setAmount] = useState(0)
  const [date, setDate] = useState(TODAY)
  const [mode, setMode] = useState<Payment['mode']>('Virement')
  useEffect(() => {
    if (e) setAmount(dueOf(e))
  }, [echeanceId])
  if (!e) return <Modal open={false} onClose={onClose}>{null}</Modal>
  const remaining = Math.max(0, dueOf(e) - amount)
  const submit = () => {
    record(e.id, { amount, date, mode })
    toast({
      title: `Règlement de ${eur(amount, true)} enregistré`,
      description: remaining === 0 ? 'Échéance soldée · quittance générée et envoyée automatiquement.' : `Reste dû : ${eur(remaining, true)} · l’échéance passe en « partiel ».`,
      tone: 'success',
    })
    onClose()
  }
  return (
    <Modal
      open={!!e}
      onClose={onClose}
      title="Enregistrer un règlement"
      subtitle={t ? `${t.civility} ${t.firstName} ${t.lastName} · échéance de ${monthLabel(e.period)}` : ''}
      width={460}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={submit} disabled={amount <= 0}>Enregistrer</Button>
        </>
      }
    >
      <div className="space-y-4 px-5 pb-5">
        <div className="grid grid-cols-3 gap-2 rounded-lg border border-line bg-surface-2 p-3 text-[12px]">
          <div>
            <div className="text-ink-3">Appelé</div>
            <div className="num mt-0.5 font-medium">{eur(totalOf(e), true)}</div>
          </div>
          <div>
            <div className="text-ink-3">Déjà réglé</div>
            <div className="num mt-0.5 font-medium">{eur(totalOf(e) - dueOf(e), true)}</div>
          </div>
          <div>
            <div className="text-ink-3">Reste dû</div>
            <div className="num mt-0.5 font-medium text-danger">{eur(dueOf(e), true)}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Montant reçu">
            <Input type="number" value={amount} onChange={(ev) => setAmount(+ev.target.value)} suffix="€" autoFocus />
          </Field>
          <Field label="Date de valeur">
            <Input type="date" value={date} onChange={(ev) => setDate(ev.target.value)} />
          </Field>
        </div>
        <Field label="Mode de règlement">
          <Segmented<Payment['mode']> value={mode} onChange={setMode} options={['Virement', 'Prélèvement', 'Chèque', 'Espèces'].map((m) => ({ value: m as Payment['mode'], label: m }))} />
        </Field>
        <div className="text-[12px] text-ink-3">
          {remaining === 0 ? (
            <span className="text-ok">✓ L’échéance sera soldée. La quittance sera générée automatiquement.</span>
          ) : (
            <span>Paiement partiel : il restera {eur(remaining, true)} à encaisser.</span>
          )}
        </div>
      </div>
    </Modal>
  )
}
