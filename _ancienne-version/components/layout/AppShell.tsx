import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell() {
  const loc = useLocation()
  const main = useRef<HTMLDivElement>(null)
  useEffect(() => {
    main.current?.scrollTo({ top: 0 })
  }, [loc.pathname])
  return (
    <div className="flex h-full overflow-hidden bg-bg">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main ref={main} className="min-h-0 flex-1 overflow-y-auto">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}

export function Page({ title, subtitle, actions, children, className, wide }: { title?: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; wide?: boolean }) {
  return (
    <div className={`mx-auto w-full px-4 pt-6 pb-16 md:px-8 ${wide ? 'max-w-[1600px]' : 'max-w-[1360px]'} ${className ?? ''}`}>
      {(title || actions) && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            {title && <h1 className="text-[22px] font-semibold tracking-[-0.022em] text-ink">{title}</h1>}
            {subtitle && <p className="mt-1 text-[13px] text-ink-3">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
