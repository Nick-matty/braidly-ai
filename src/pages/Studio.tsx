import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BRAID_COLORS, FINISHES, LENGTHS, PARTINGS, STYLINGS, THICKNESSES, type Finish, type Length, type Parting, type Styling, type Thickness } from '@shared/options.ts'
import { HAIRSTYLE_MAP } from '@shared/hairstyles.ts'
import { useApp } from '../lib/store.tsx'
import { addLook, getLooks } from '../lib/local.ts'
import { BraidSwatch } from '../components/ColorBraid.tsx'
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, SparkleIcon } from '../components/Icons.tsx'
import { Chip, EmptyState, PageHeader, PrimaryButton, SecondaryButton, buttonClass, cx } from '../components/ui.tsx'
import type { CustomLook } from '../lib/types.ts'

export function Studio() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { signedIn, me, notify, savePrefs } = useApp()
  const style = id ? HAIRSTYLE_MAP[id] : undefined

  const [length, setLength] = useState<Length>(style?.lengths[0] ?? 'mid-back')
  const [thickness, setThickness] = useState<Thickness>(style?.thicknesses[0] ?? 'medium')
  const [parting, setParting] = useState<Parting>(style?.partings[0] ?? 'middle')
  const [finish, setFinish] = useState<Finish>(style?.finishes[0] ?? 'straight-ends')
  const [styling, setStyling] = useState<Styling>(style?.stylings[0] ?? 'down')
  const [colors, setColors] = useState<string[]>(
    (params.get('colors') ?? style?.colors.slice(0, 2).join(',') ?? '1B').split(',').filter(Boolean).slice(0, 3),
  )
  const [looks, setLooks] = useState<CustomLook[]>([])

  useEffect(() => {
    setLooks(getLooks(me?.user?.id))
  }, [me?.user?.id])

  const extra = useMemo(() => Object.fromEntries(BRAID_COLORS.map((c) => [c.code, c.hex])), [])
  const colorQuery = colors.join(',')

  if (!style) {
    return <EmptyState title="Style not found" body="Choose a style from the catalogue first." action={<Link to="/explore" className={buttonClass.secondary}>Browse styles</Link>} />
  }

  const current = style
  const previewLink = `/preview?style=${current.id}&colors=${colorQuery}&length=${length}&thickness=${thickness}`

  function toggleColor(code: string) {
    setColors((prev) => {
      if (prev.includes(code)) return prev.length === 1 ? prev : prev.filter((c) => c !== code)
      if (prev.length >= 3) return [...prev.slice(1), code]
      return [...prev, code]
    })
  }

  function saveLook() {
    if (!signedIn || !me?.user) {
      navigate('/signin?next=/studio/' + current.id)
      return
    }
    const look: CustomLook = { hairstyleId: current.id, colors, length, thickness, parting, finish, styling }
    setLooks(addLook(me.user.id, look))
    notify('Look saved. Find it in My hairstyles.')
  }

  async function saveToProfile() {
    if (!signedIn) {
      navigate('/signin?next=/studio/' + current.id)
      return
    }
    try {
      await savePrefs({
        faceShape: me?.preferences?.faceShape ?? null,
        lengths: [length],
        thicknesses: [thickness],
        colors,
        occasions: me?.preferences?.occasions ?? [],
        tastes: me?.preferences?.tastes ?? [],
        parting,
        finish,
        styling,
      })
      notify('Preferences updated from this look.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save preferences.', 'error')
    }
  }

  return (
    <div>
      <Link to={`/style/${style.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-mocha hover:text-espresso">
        <ArrowLeftIcon className="h-4 w-4" /> {style.name}
      </Link>
      <PageHeader
        eyebrow="Design studio"
        title="Style it your way"
        intro="Choose the length, thickness, partings and finish. Your choices carry into the photo preview and the summary you show your braider."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
        <div className="min-w-0 space-y-6">
          <div className="overflow-hidden rounded-3xl border border-espresso/10 bg-white/60">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
              <img src={style.image} alt={style.name} className="h-44 w-full rounded-2xl object-cover sm:h-40 sm:w-32" />
              <div>
                <p className="text-[11px] tracking-[0.16em] text-clay uppercase">{style.categoryLabel}</p>
                <h2 className="mt-1 text-2xl leading-tight">{style.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-mocha">{style.description}</p>
              </div>
            </div>
          </div>

          <OptionSection
            label="Length"
            options={LENGTHS.map((o) => ({ id: o.id, label: o.label }))}
            value={length}
            allowed={style.lengths}
            onChange={(v) => setLength(v as Length)}
          />
          <OptionSection
            label="Thickness"
            options={THICKNESSES.map((o) => ({ id: o.id, label: o.label }))}
            value={thickness}
            allowed={style.thicknesses}
            onChange={(v) => setThickness(v as Thickness)}
          />
          <OptionSection
            label="Parting"
            options={PARTINGS.map((o) => ({ id: o.id, label: o.label }))}
            value={parting}
            allowed={style.partings}
            onChange={(v) => setParting(v as Parting)}
          />
          <OptionSection
            label="Finishing"
            options={FINISHES.map((o) => ({ id: o.id, label: o.label }))}
            value={finish}
            allowed={style.finishes}
            onChange={(v) => setFinish(v as Finish)}
          />
          <OptionSection
            label="Styling"
            options={STYLINGS.map((o) => ({ id: o.id, label: o.label }))}
            value={styling}
            allowed={style.stylings}
            onChange={(v) => setStyling(v as Styling)}
          />

          <div className="rounded-3xl border border-espresso/10 bg-white/60 p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <p className="text-sm font-medium">Colour</p>
              <span className="text-xs text-mocha/70">{colors.length} of 3</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {BRAID_COLORS.filter((c) => style.colors.includes(c.code) || BRAID_COLORS.slice(0, 12).includes(c)).map((color) => (
                <button
                  key={color.code}
                  type="button"
                  onClick={() => toggleColor(color.code)}
                  aria-pressed={colors.includes(color.code)}
                  className={cx(
                    'flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs transition',
                    colors.includes(color.code)
                      ? 'border-espresso bg-espresso text-cream'
                      : 'border-espresso/15 bg-white/70 text-mocha hover:border-espresso/30',
                  )}
                >
                  <span className="h-4 w-4 rounded-full border border-white/30" style={{ backgroundColor: color.hex }} />
                  {color.code}
                </button>
              ))}
            </div>
            <Link to={`/colour?colors=${colorQuery}`} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-clay-dark hover:text-espresso">
              Open the full colour palette <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl bg-espresso text-cream">
            <BraidSwatch codes={colors} className="h-40 w-full" extra={extra} />
            <div className="p-5">
              <p className="text-[10px] tracking-[0.18em] text-rose uppercase">Your look</p>
              <h2 className="mt-1.5 font-display text-2xl leading-tight">{style.name}</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <SummaryRow label="Length" value={label(LENGTHS, length)} />
                <SummaryRow label="Thickness" value={label(THICKNESSES, thickness)} />
                <SummaryRow label="Parting" value={label(PARTINGS, parting)} />
                <SummaryRow label="Finishing" value={label(FINISHES, finish)} />
                <SummaryRow label="Styling" value={label(STYLINGS, styling)} />
                <SummaryRow
                  label="Colour"
                  value={colors.map((c) => BRAID_COLORS.find((x) => x.code === c)?.name ?? c).join(' + ')}
                />
                <SummaryRow label="Install" value={style.installTime} />
              </dl>
            </div>
          </div>
          <div className="space-y-2 rounded-3xl border border-espresso/10 bg-white/60 p-4">
            <PrimaryButton onClick={() => navigate(previewLink)} className="w-full">
              <SparkleIcon className="h-4 w-4" /> Preview on my photo
            </PrimaryButton>
            <SecondaryButton onClick={saveLook} className="w-full">
              <CheckIcon className="h-4 w-4" /> Save this combination
            </SecondaryButton>
            <button type="button" onClick={saveToProfile} className="w-full text-xs font-medium text-clay-dark hover:text-espresso">
              Use as my saved preferences
            </button>
          </div>
          <p className="px-1 text-xs leading-relaxed text-mocha/70">
            Install time and upkeep vary with hair length and braider. Your saved look is a clear brief for the salon.
          </p>
        </aside>
      </div>

      {looks.length ? (
        <section className="mt-10">
          <h2 className="mb-4 text-2xl">Saved combinations</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {looks.map((look, index) => {
              const lookStyle = HAIRSTYLE_MAP[look.hairstyleId]
              if (!lookStyle) return null
              return (
                <Link
                  key={`${look.hairstyleId}-${index}`}
                  to={`/preview?style=${look.hairstyleId}&colors=${look.colors.join(',')}&length=${look.length}&thickness=${look.thickness}`}
                  className="rounded-2xl border border-espresso/10 bg-white/60 p-3 transition hover:border-clay/40"
                >
                  <BraidSwatch codes={look.colors} className="h-16 w-full" extra={extra} />
                  <p className="mt-2 text-sm font-medium">{lookStyle.name}</p>
                  <p className="text-xs text-mocha">
                    {label(LENGTHS, look.length)} · {label(THICKNESSES, look.thickness)} · {look.colors.join(' + ')}
                  </p>
                </Link>
              )
            })}
          </div>
        </section>
      ) : null}
    </div>
  )
}

function label(list: { id: string; label: string }[], value: string) {
  return list.find((l) => l.id === value)?.label ?? value
}

function SummaryRow({ label: text, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-cream/10 pb-1.5 last:border-0">
      <dt className="text-cream/55">{text}</dt>
      <dd className="text-right text-cream">{value}</dd>
    </div>
  )
}

function OptionSection({
  label: title,
  options,
  value,
  allowed,
  onChange,
}: {
  label: string
  options: { id: string; label: string }[]
  value: string
  allowed: string[]
  onChange: (value: string) => void
}) {
  return (
    <div className="rounded-3xl border border-espresso/10 bg-white/60 p-5">
      <p className="mb-3 text-sm font-medium">{title}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const supported = allowed.includes(o.id)
          return (
            <Chip
              key={o.id}
              active={value === o.id}
              onClick={() => onChange(o.id)}
              className={cx(!supported && 'opacity-55')}
            >
              {o.label}
              {!supported ? <span className="ml-1 text-[10px]">·</span> : null}
            </Chip>
          )
        })}
      </div>
      <p className="mt-2 text-[11px] text-mocha/60">Styles marked · are unusual for this braid but still possible.</p>
    </div>
  )
}
