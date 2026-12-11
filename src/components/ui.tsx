import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

export const buttonClass = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition hover:bg-mocha active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50',
  clay:
    'inline-flex items-center justify-center gap-2 rounded-full bg-clay px-6 py-3 text-sm font-medium text-white transition hover:bg-clay-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50',
  secondary:
    'inline-flex items-center justify-center gap-2 rounded-full border border-espresso/15 bg-white/70 px-5 py-2.5 text-sm font-medium text-espresso transition hover:border-espresso/30 hover:bg-white disabled:opacity-50',
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-mocha transition hover:bg-sand hover:text-espresso',
}

export function PrimaryButton({ className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cx(buttonClass.primary, className)} {...props}>
      {children}
    </button>
  )
}

export function SecondaryButton({ className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cx(buttonClass.secondary, className)} {...props}>
      {children}
    </button>
  )
}

export function Chip({
  active,
  onClick,
  children,
  className,
}: {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={Boolean(active)}
      className={cx(
        'shrink-0 rounded-full border px-4 py-2 text-[13px] transition',
        active
          ? 'border-espresso bg-espresso text-cream'
          : 'border-espresso/15 bg-white/60 text-mocha hover:border-espresso/30 hover:text-espresso',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  action,
  className,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('mb-5 flex items-end justify-between gap-4', className)}>
      <div>
        {eyebrow ? (
          <p className="mb-1.5 text-[11px] font-medium tracking-[0.18em] text-clay uppercase">{eyebrow}</p>
        ) : null}
        <h2 className="text-2xl leading-tight text-espresso sm:text-[28px]">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        'inline-block animate-spin rounded-full border-2 border-current border-t-transparent',
        className ?? 'h-5 w-5',
      )}
      aria-hidden
    />
  )
}

export function Notice({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'error' | 'ok'
  title?: string
  children: ReactNode
}) {
  const styles =
    tone === 'error'
      ? 'border-rose-deep/40 bg-rose/25 text-espresso'
      : tone === 'ok'
        ? 'border-clay/30 bg-sand text-espresso'
        : 'border-espresso/10 bg-white/70 text-mocha'
  return (
    <div className={cx('rounded-2xl border p-4 text-sm leading-relaxed', styles)} role={tone === 'error' ? 'alert' : undefined}>
      {title ? <p className="mb-1 font-medium text-espresso">{title}</p> : null}
      <div className="space-y-2">{children}</div>
    </div>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-espresso/15 bg-white/40 px-6 py-12 text-center">
      <h3 className="mb-2 text-xl">{title}</h3>
      <p className="mx-auto mb-5 max-w-sm text-sm leading-relaxed text-mocha">{body}</p>
      {action}
    </div>
  )
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <header className="mb-7">
      <p className="mb-2 text-[11px] font-medium tracking-[0.2em] text-clay uppercase">{eyebrow}</p>
      <h1 className="text-3xl leading-[1.1] text-espresso sm:text-4xl">{title}</h1>
      {intro ? <p className="mt-3 max-w-xl text-sm leading-relaxed text-mocha">{intro}</p> : null}
    </header>
  )
}

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label className="text-sm font-medium text-espresso">{children}</label>
      {hint ? <span className="text-xs text-mocha/70">{hint}</span> : null}
    </div>
  )
}

export const inputClass =
  'w-full rounded-2xl border border-espresso/15 bg-white/80 px-4 py-3 text-sm text-espresso outline-none transition placeholder:text-mocha/50 focus:border-clay focus:ring-2 focus:ring-clay/20'

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm font-medium text-clay-dark hover:text-espresso">
      {children}
    </Link>
  )
}
