import { clsx } from 'clsx'
import { motion } from 'motion/react'
import { forwardRef, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { initials } from '../../lib/format'

export const cn = clsx

// ── Button ────────────────────────────────────────────────────────
type BtnVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger' | 'subtle'
type BtnSize = 'xs' | 'sm' | 'md' | 'lg'
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: BtnSize
  icon?: ReactNode
  iconRight?: ReactNode
  kbd?: string
  loading?: boolean
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', icon, iconRight, kbd, loading, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'group/btn relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[7px] font-medium transition-[background,color,box-shadow,transform,opacity] duration-150 select-none active:translate-y-[0.5px] disabled:pointer-events-none disabled:opacity-45',
        {
          xs: 'h-6 px-2 text-[12px]',
          sm: 'h-7 px-2.5 text-[12.5px]',
          md: 'h-8 px-3 text-[13px]',
          lg: 'h-10 px-4 text-[14px]',
        }[size],
        {
          primary: 'bg-ink text-surface shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_1px_2px_rgba(0,0,0,0.2)] hover:bg-ink/88',
          accent: 'bg-accent text-accent-ink shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_1px_2px_rgba(0,0,0,0.15)] hover:bg-accent-2',
          secondary: 'border border-line bg-surface text-ink shadow-sm hover:border-line-strong hover:bg-surface-2',
          ghost: 'text-ink-2 hover:bg-sunken hover:text-ink',
          subtle: 'bg-sunken text-ink hover:bg-line',
          danger: 'border border-danger/25 bg-danger-soft text-danger hover:border-danger/40',
        }[variant],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
      {iconRight}
      {kbd && <Kbd className={variant === 'primary' || variant === 'accent' ? 'border-white/15 bg-white/10 text-current/70' : ''}>{kbd}</Kbd>}
    </button>
  )
})

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn('h-3.5 w-3.5 animate-spin', className)} viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.8" />
      <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd className={cn('ml-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-line bg-surface-2 px-1 font-sans text-[10.5px] font-medium text-ink-3', className)}>
      {children}
    </kbd>
  )
}

// ── Badge ─────────────────────────────────────────────────────────
export type Tone = 'neutral' | 'ok' | 'warn' | 'danger' | 'info' | 'accent' | 'brass'
const toneCls: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-2 border-line',
  ok: 'bg-ok-soft text-ok border-ok/15',
  warn: 'bg-warn-soft text-warn border-warn/15',
  danger: 'bg-danger-soft text-danger border-danger/15',
  info: 'bg-info-soft text-info border-info/15',
  accent: 'bg-accent-soft text-accent border-accent/15',
  brass: 'bg-brass-soft text-brass border-brass/20',
}
const dotCls: Record<Tone, string> = {
  neutral: 'bg-ink-4',
  ok: 'bg-ok',
  warn: 'bg-warn',
  danger: 'bg-danger',
  info: 'bg-info',
  accent: 'bg-accent',
  brass: 'bg-brass',
}
export function Badge({ tone = 'neutral', dot, children, className, pulse }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string; pulse?: boolean }) {
  return (
    <span className={cn('inline-flex h-[20px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[5px] border px-1.5 text-[11.5px] font-medium', toneCls[tone], className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotCls[tone], pulse && 'pulse-dot')} />}
      {children}
    </span>
  )
}
export function Dot({ tone = 'neutral', className, pulse }: { tone?: Tone; className?: string; pulse?: boolean }) {
  return <span className={cn('inline-block h-1.5 w-1.5 shrink-0 rounded-full', dotCls[tone], pulse && 'pulse-dot', className)} />
}

// ── Avatar ────────────────────────────────────────────────────────
export function Avatar({ name, hue = 200, size = 28, square, className }: { name: string; hue?: number; size?: number; square?: boolean; className?: string }) {
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center font-medium tracking-tight select-none', square ? 'rounded-[7px]' : 'rounded-full', className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `hsl(${hue} 35% 50% / 0.14)`,
        color: `color-mix(in oklab, hsl(${hue} 45% 38%) 72%, var(--ink))`,
        boxShadow: `inset 0 0 0 1px hsl(${hue} 35% 50% / 0.16)`,
      }}
    >
      {initials(name)}
    </span>
  )
}

// ── Surfaces ──────────────────────────────────────────────────────
export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-xl border border-line bg-surface shadow-sm', className)} {...rest}>
      {children}
    </div>
  )
}
export function CardHeader({ title, subtitle, right, className, icon }: { title: ReactNode; subtitle?: ReactNode; right?: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 px-4 pt-3.5 pb-3', className)}>
      <div className="flex min-w-0 items-center gap-2">
        {icon && <span className="text-ink-3">{icon}</span>}
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-semibold tracking-[-0.005em] text-ink">{title}</h3>
          {subtitle && <p className="mt-0.5 truncate text-[12px] text-ink-3">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  )
}
export function Divider({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-line', className)} />
}
export function SectionLabel({ children, className, right }: { children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <div className={cn('flex items-center justify-between', className)}>
      <span className="text-[11px] font-medium tracking-[0.04em] text-ink-3 uppercase">{children}</span>
      {right}
    </div>
  )
}

// ── Forms ─────────────────────────────────────────────────────────
export function Field({ label, hint, children, className, right }: { label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 flex items-center justify-between text-[12px] font-medium text-ink-2">
        <span className="flex items-center gap-1.5">{label}</span>
        {right}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-ink-3">{hint}</span>}
    </label>
  )
}
const inputCls =
  'h-8 w-full rounded-[7px] border border-line bg-surface px-2.5 text-[13px] text-ink shadow-sm outline-none transition placeholder:text-ink-4 hover:border-line-strong focus:border-accent/60 focus:ring-[3px] focus:ring-accent/12'
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { suffix?: ReactNode; prefix?: ReactNode }>(function Input(
  { className, suffix, prefix, ...rest },
  ref,
) {
  if (suffix || prefix)
    return (
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[12.5px] text-ink-3">{prefix}</span>}
        <input ref={ref} className={cn(inputCls, prefix && 'pl-7', suffix && 'pr-10', className)} {...rest} />
        {suffix && <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[12.5px] text-ink-3">{suffix}</span>}
      </div>
    )
  return <input ref={ref} className={cn(inputCls, className)} {...rest} />
})
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(inputCls, 'appearance-none pr-7', className)} {...rest}>
        {children}
      </select>
      <svg className="pointer-events-none absolute top-1/2 right-2.5 h-3 w-3 -translate-y-1/2 text-ink-3" viewBox="0 0 12 12" fill="none">
        <path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputCls, 'h-auto min-h-[90px] py-2 leading-relaxed', className)} {...rest} />
}
export function Switch({ checked, onChange, size = 'md' }: { checked: boolean; onChange: (v: boolean) => void; size?: 'sm' | 'md' }) {
  const w = size === 'sm' ? 26 : 30
  const h = size === 'sm' ? 15 : 17
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={(e) => {
        e.stopPropagation()
        onChange(!checked)
      }}
      className={cn('relative shrink-0 rounded-full transition-colors duration-200', checked ? 'bg-accent' : 'bg-line-strong')}
      style={{ width: w, height: h }}
    >
      <motion.span
        className="absolute top-[2px] left-[2px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
        style={{ width: h - 4, height: h - 4 }}
        animate={{ x: checked ? w - h : 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 35 }}
      />
    </button>
  )
}
export function Checkbox({ checked, onChange, indeterminate }: { checked: boolean; onChange: (v: boolean) => void; indeterminate?: boolean }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      onClick={(e) => {
        e.stopPropagation()
        onChange(!checked)
      }}
      className={cn(
        'flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[4px] border transition-colors',
        checked || indeterminate ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong bg-surface hover:border-ink-3',
      )}
    >
      {checked && !indeterminate && (
        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none">
          <path d="M2.5 6.2 5 8.5l4.5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {indeterminate && <span className="h-[1.5px] w-2 rounded bg-current" />}
    </button>
  )
}

// ── Segmented control & tabs (indicateur animé) ───────────────────
export function Segmented<T extends string>({ value, onChange, options, size = 'md' }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; icon?: ReactNode }[]; size?: 'sm' | 'md' }) {
  const id = useId()
  return (
    <div className={cn('inline-flex items-center rounded-[8px] border border-line bg-sunken p-[2px]', size === 'sm' ? 'h-7' : 'h-8')}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn('relative flex h-full items-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] font-medium transition-colors', value === o.value ? 'text-ink' : 'text-ink-3 hover:text-ink-2')}
        >
          {value === o.value && (
            <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-[6px] border border-line bg-surface shadow-sm" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
          )}
          <span className="relative flex items-center gap-1.5">
            {o.icon}
            {o.label}
          </span>
        </button>
      ))}
    </div>
  )
}

export function Tabs<T extends string>({ value, onChange, tabs, className }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: ReactNode; count?: number }[]; className?: string }) {
  const id = useId()
  return (
    <div className={cn('flex items-center gap-5 border-b border-line', className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(t.value)}
          className={cn('relative -mb-px flex h-9 items-center gap-1.5 text-[13px] font-medium transition-colors', value === t.value ? 'text-ink' : 'text-ink-3 hover:text-ink-2')}
        >
          {t.label}
          {t.count !== undefined && <span className={cn('num rounded-[4px] px-1 text-[11px]', value === t.value ? 'bg-ink text-surface' : 'bg-sunken text-ink-3')}>{t.count}</span>}
          {value === t.value && <motion.span layoutId={`tab-${id}`} className="absolute inset-x-0 -bottom-px h-[1.5px] bg-ink" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
        </button>
      ))}
    </div>
  )
}

// ── Divers ────────────────────────────────────────────────────────
export function Tooltip({ content, children, side = 'top' }: { content: ReactNode; children: ReactNode; side?: 'top' | 'bottom' }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span
        className={cn(
          'pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-[11.5px] whitespace-nowrap text-surface opacity-0 shadow-md transition-opacity delay-0 duration-150 group-hover/tt:opacity-100 group-hover/tt:delay-300',
          side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
        )}
      >
        {content}
      </span>
    </span>
  )
}

export function KeyValue({ label, value, mono, className }: { label: ReactNode; value: ReactNode; mono?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4 py-1.5', className)}>
      <span className="shrink-0 text-[12.5px] text-ink-3">{label}</span>
      <span className={cn('min-w-0 truncate text-right text-[13px] text-ink', mono && 'num')}>{value}</span>
    </div>
  )
}

export function Progress({ value, tone = 'accent', className }: { value: number; tone?: Tone; className?: string }) {
  return (
    <div className={cn('h-1 w-full overflow-hidden rounded-full bg-sunken', className)}>
      <motion.div className={cn('h-full rounded-full', dotCls[tone])} initial={{ width: 0 }} animate={{ width: `${Math.min(100, value)}%` }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} />
    </div>
  )
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink-3">{icon}</div>}
      <p className="text-[13.5px] font-medium text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-[12.5px] text-ink-3">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-start gap-2 rounded-lg border border-dashed border-brass/35 bg-brass-soft/60 px-3 py-2 text-[11.5px] leading-relaxed text-brass', className)}>
      <svg viewBox="0 0 16 16" className="mt-[1px] h-3.5 w-3.5 shrink-0" fill="none">
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.3" />
        <path d="M8 7.2v3.6M8 5.2v.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span>{children}</span>
    </div>
  )
}
