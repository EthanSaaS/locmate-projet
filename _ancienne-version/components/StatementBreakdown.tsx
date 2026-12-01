import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Info } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { LotStatement } from '../lib/finance'
import { eur, fmtDate, pct } from '../lib/format'
import { cn } from './ui/primitives'

/** Décomposition expliquée d'un reversement pour un lot : chaque ligne se déplie. */
export function StatementBreakdown({ st, deposit, mandateRef, compact }: { st: LotStatement; deposit?: number; mandateRef?: string; compact?: boolean }) {
  const e = st.echeance
  const fees = st.fees.reduce((a, b) => a + b.amount, 0)
  const exp = st.expenses.reduce((a, b) => a + b.amount, 0)
  return (
    <div className="text-[13px]">
      <Line
        label="Loyer encaissé"
        amount={st.rentPart}
        detail={
          e ? (
            <>
              <Row k="Échéance" v={`${eur(e.rent, true)} loyer + ${eur(e.charges, true)} charges`} />
              {e.payments.map((p, i) => (
                <Row key={i} k={`Règlement du ${fmtDate(p.date)}`} v={`${eur(p.amount, true)} · ${p.mode.toLowerCase()}`} />
              ))}
              <Row k="Imputation" v="Au prorata loyer / charges (règle de l’agence)" />
              <Row k="Part loyer" v={`${eur(st.collected, true)} × ${pct((e.rent / (e.rent + e.charges)) * 100)} = ${eur(st.rentPart, true)}`} strong />
            </>
          ) : (
            <Row k="Aucune échéance" v="Lot non loué sur la période" />
          )
        }
      />
      <Line
        label={`Commission de gestion · ${pct(st.rate, st.rate % 1 ? 1 : 0)}`}
        amount={-st.commission}
        detail={
          <>
            {mandateRef && <Row k="Règle appliquée" v={`Mandat ${mandateRef}`} />}
            <Row k="Assiette" v={`${st.baseLabel} : ${eur(st.base, true)}`} />
            <Row k="Calcul" v={`${eur(st.base, true)} × ${pct(st.rate, 2)} = ${eur(st.commission, true)} TTC`} strong />
            <Row k="Dont TVA 20 %" v={`${eur(st.commissionHT, true)} HT + ${eur(st.commissionVAT, true)} TVA`} />
            {st.capped && <Row k="Plafond" v="Plafond contractuel appliqué" />}
          </>
        }
      />
      {st.fees.map((f, i) => (
        <Line key={i} label={f.label} amount={-f.amount} detail={<Row k="Règle" v={f.detail} />} />
      ))}
      {st.expenses.length > 0 && (
        <Line
          label="Frais à la charge du propriétaire"
          amount={-exp}
          detail={st.expenses.map((x) => (
            <Row key={x.id} k={`${x.label} · ${fmtDate(x.date)}`} v={`${eur(x.amount, true)} — ${x.supplier}`} />
          ))}
        />
      )}
      <div className="mt-1 flex items-center justify-between border-t border-line-strong pt-2.5">
        <span className="font-semibold">Net à reverser</span>
        <motion.span key={st.net} initial={{ opacity: 0.4, y: -2 }} animate={{ opacity: 1, y: 0 }} className="num text-[15px] font-semibold text-accent">
          {eur(st.net, true)}
        </motion.span>
      </div>
      {!compact && (
        <div className="mt-4 rounded-lg border border-line bg-surface-2 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-ink-3">
            <Info size={12} /> Flux non reversés — traités selon leur nature
          </div>
          <Row k="Provisions sur charges encaissées" v={`${eur(st.chargesPart, true)} → compte charges du lot (régularisation annuelle)`} />
          {deposit !== undefined && <Row k="Dépôt de garantie détenu" v={`${eur(deposit, true)} → compte des dépôts, hors reversement`} />}
        </div>
      )}
      {fees === 0 && null}
    </div>
  )
}

function Line({ label, amount, detail }: { label: string; amount: number; detail: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-line last:border-0">
      <button onClick={() => setOpen(!open)} className="group flex w-full items-center gap-2 py-2 text-left">
        <ChevronRight size={13} className={cn('text-ink-4 transition-transform', open && 'rotate-90')} />
        <span className="flex-1 text-ink-2 group-hover:text-ink">{label}</span>
        <span className={cn('num font-medium', amount < 0 ? 'text-ink' : 'text-ink')}>
          {amount < 0 ? '− ' : ''}
          {eur(Math.abs(amount), true)}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="mb-2.5 ml-5 rounded-md bg-surface-2 px-3 py-2">{detail}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Row({ k, v, strong }: { k: string; v: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-0.5 text-[12px]">
      <span className="text-ink-3">{k}</span>
      <span className={cn('num text-right', strong ? 'font-medium text-ink' : 'text-ink-2')}>{v}</span>
    </div>
  )
}
