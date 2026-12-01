import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from './primitives'

function useEsc(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
}

export function Drawer({ open, onClose, children, width = 520, title, subtitle, actions }: { open: boolean; onClose: () => void; children: ReactNode; width?: number; title?: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  useEsc(open, onClose)
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-ink/10 backdrop-blur-[1.5px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onClick={onClose} />
          <motion.aside
            className="absolute top-2 right-2 bottom-2 flex max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-lg"
            style={{ width }}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.8 }}
          >
            {title !== undefined && (
              <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-3.5">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold tracking-[-0.01em]">{title}</div>
                  {subtitle && <div className="mt-0.5 truncate text-[12px] text-ink-3">{subtitle}</div>}
                </div>
                <div className="flex items-center gap-1.5">
                  {actions}
                  <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink">
                    <X size={15} />
                  </button>
                </div>
              </header>
            )}
            <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export function Modal({ open, onClose, children, width = 480, title, subtitle, footer, className }: { open: boolean; onClose: () => void; children: ReactNode; width?: number; title?: ReactNode; subtitle?: ReactNode; footer?: ReactNode; className?: string }) {
  useEsc(open, onClose)
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto px-4 pt-[10vh] pb-10">
          <motion.div className="fixed inset-0 bg-ink/20 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={onClose} />
          <motion.div
            className={cn('relative w-full overflow-hidden rounded-xl border border-line bg-surface shadow-lg', className)}
            style={{ maxWidth: width }}
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
          >
            {title && (
              <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
                <div>
                  <h2 className="text-[14.5px] font-semibold tracking-[-0.01em]">{title}</h2>
                  {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-3">{subtitle}</p>}
                </div>
                <button onClick={onClose} className="-mt-0.5 -mr-1 flex h-7 w-7 items-center justify-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink">
                  <X size={15} />
                </button>
              </header>
            )}
            <div>{children}</div>
            {footer && <footer className="flex items-center justify-end gap-2 border-t border-line bg-surface-2 px-5 py-3">{footer}</footer>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export function Popover({ trigger, children, align = 'left', width = 240, className }: { trigger: (p: { open: boolean; toggle: () => void }) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right'; width?: number; className?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', h)
    window.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', h)
      window.removeEventListener('keydown', k)
    }
  }, [open])
  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((v) => !v) })}
      <AnimatePresence>
        {open && (
          <motion.div
            className={cn('absolute top-full z-50 mt-1.5 overflow-hidden rounded-[10px] border border-line bg-surface p-1 shadow-lg', align === 'right' ? 'right-0' : 'left-0', className)}
            style={{ width }}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -2, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function MenuItem({ icon, children, hint, onClick, danger, active }: { icon?: ReactNode; children: ReactNode; hint?: ReactNode; onClick?: () => void; danger?: boolean; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex h-8 w-full items-center gap-2.5 rounded-[6px] px-2 text-left text-[13px] transition-colors', danger ? 'text-danger hover:bg-danger-soft' : 'text-ink hover:bg-sunken', active && 'bg-sunken')}
    >
      {icon && <span className="text-ink-3">{icon}</span>}
      <span className="flex-1 truncate">{children}</span>
      {hint && <span className="text-[11.5px] text-ink-3">{hint}</span>}
    </button>
  )
}
