import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, Check, Info, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/store'
import { cn } from '../ui/primitives'

export function Toaster() {
  const toasts = useStore((s) => s.toasts)
  const dismiss = useStore((s) => s.dismissToast)
  const nav = useNavigate()
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[360px] max-w-[calc(100vw-32px)] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-surface p-3 pr-2.5 shadow-lg"
          >
            <span
              className={cn(
                'mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
                t.tone === 'success' ? 'bg-ok text-white' : t.tone === 'warning' ? 'bg-warn text-white' : 'bg-ink text-surface',
              )}
            >
              {t.tone === 'success' ? <Check size={12} strokeWidth={3} /> : t.tone === 'warning' ? <AlertTriangle size={11} strokeWidth={2.5} /> : <Info size={12} strokeWidth={2.5} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-medium text-ink">{t.title}</div>
              {t.description && <div className="mt-0.5 text-[12px] leading-snug text-ink-3">{t.description}</div>}
              {t.action && (
                <button
                  onClick={() => {
                    nav(t.action!.to)
                    dismiss(t.id)
                  }}
                  className="mt-1.5 text-[12px] font-medium text-accent hover:underline"
                >
                  {t.action.label} →
                </button>
              )}
            </div>
            <button onClick={() => dismiss(t.id)} className="flex h-6 w-6 items-center justify-center rounded-md text-ink-4 hover:bg-sunken hover:text-ink">
              <X size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
