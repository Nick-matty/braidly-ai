import { BRAID_COLORS } from '@shared/options.ts'
import { cx } from './ui.tsx'

const HEX: Record<string, string> = Object.fromEntries(BRAID_COLORS.map((c) => [c.code, c.hex]))

export function hexFor(code: string, extra?: Record<string, string>) {
  return extra?.[code] ?? HEX[code] ?? '#4a3024'
}

export function braidBackground(codes: string[], extra?: Record<string, string>) {
  const list = codes.length ? codes.map((c) => hexFor(c, extra)) : ['#1d1815']
  const shine = 'repeating-linear-gradient(125deg, rgba(255,255,255,0.16) 0 2px, rgba(255,255,255,0) 2px 7px)'
  if (list.length === 1) {
    return `radial-gradient(120% 60% at 30% 20%, rgba(255,255,255,0.22), transparent 60%), ${shine}, linear-gradient(180deg, ${list[0]}, ${list[0]})`
  }
  if (list.length === 2) {
    return `${shine}, repeating-linear-gradient(115deg, ${list[0]} 0 10px, ${list[1]} 10px 20px)`
  }
  return `${shine}, repeating-linear-gradient(120deg, ${list[0]} 0 8px, ${list[1]} 8px 16px, ${list[2]} 16px 24px)`
}

export function BraidSwatch({
  codes,
  className,
  extra,
}: {
  codes: string[]
  className?: string
  extra?: Record<string, string>
}) {
  return (
    <div
      className={cx('rounded-xl', className ?? 'h-14 w-full')}
      style={{ backgroundImage: braidBackground(codes, extra) }}
      aria-hidden
    />
  )
}

export function ColorDots({ codes, extra }: { codes: string[]; extra?: Record<string, string> }) {
  return (
    <span className="inline-flex -space-x-1.5">
      {codes.map((code) => (
        <span
          key={code}
          className="h-5 w-5 rounded-full border-2 border-cream shadow-sm"
          style={{ backgroundColor: hexFor(code, extra) }}
          title={code}
        />
      ))}
    </span>
  )
}

export function colorLabel(code: string, extra?: Record<string, string>) {
  return extra?.[code] ? `${code} · ${extra[code]}` : code
}
