import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRAID_COLORS, COLOR_COMBOS, COLOR_MODES, type BraidColor, type ColorMode } from '@shared/options.ts'
import { api } from '../lib/api.ts'
import { useApp } from '../lib/store.tsx'
import { BraidSwatch, hexFor } from '../components/ColorBraid.tsx'
import { ArrowRightIcon, CheckIcon, PlusIcon, SparkleIcon } from '../components/Icons.tsx'
import { Chip, Notice, PageHeader, PrimaryButton, SectionHeading, SecondaryButton, buttonClass, cx } from '../components/ui.tsx'

const MAX_COLORS = 3

const MODE_NOTES: Record<ColorMode, string> = {
  single: 'One shade from root to tip.',
  ombre: 'One shade at the root that fades into another.',
  highlights: 'A main shade with fine strands of a second.',
  blend: 'Two shades mixed in each section.',
  'two-tone': 'Alternating braids in two shades.',
  'three-tone': 'Three shades alternating for a fuller mix.',
}

export function ColourStudio() {
  const [params, setParams] = useSearchParams()
  const { signedIn, notify } = useApp()
  const [colors, setColors] = useState<BraidColor[]>(BRAID_COLORS)
  const [family, setFamily] = useState<string>('all')
  const [showCustom, setShowCustom] = useState(false)
  const [custom, setCustom] = useState({ code: '', name: '', hex: '#8a5a3b', family: 'warm' })
  const [savingColor, setSavingColor] = useState(false)

  const initial = (params.get('colors') ?? '1B').split(',').filter(Boolean)
  const [selected, setSelected] = useState<string[]>(initial.slice(0, MAX_COLORS))
  const [mode, setMode] = useState<ColorMode>('two-tone')

  useEffect(() => {
    api
      .colors()
      .then((data) => {
        if (data.colors.length) {
          const merged = [...data.colors]
          setColors(merged)
        }
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    const next = new URLSearchParams(params)
    next.set('colors', selected.join(','))
    setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected.join(',')])

  const extra = useMemo(() => Object.fromEntries(colors.map((c) => [c.code, c.hex])), [colors])
  const selectedColors = selected.map((code) => colors.find((c) => c.code === code)).filter(Boolean) as BraidColor[]
  const filtered = family === 'all' ? colors : colors.filter((c) => c.family === family)

  const colorQuery = selected.join(',')

  function toggle(code: string) {
    setSelected((prev) => {
      if (prev.includes(code)) {
        return prev.length === 1 ? prev : prev.filter((c) => c !== code)
      }
      if (prev.length >= MAX_COLORS) return [...prev.slice(1), code]
      return [...prev, code]
    })
  }

  function applyCombo(codes: string[], comboMode: ColorMode) {
    setSelected(codes.slice(0, MAX_COLORS))
    setMode(comboMode)
  }

  async function addCustomColor() {
    if (!signedIn) {
      notify('Sign in to add your own colour to the catalogue.', 'error')
      return
    }
    setSavingColor(true)
    try {
      const data = await api.addColor(custom)
      setColors((prev) => {
        const rest = prev.filter((c) => c.code !== data.color.code)
        return [...rest, data.color]
      })
      setSelected([data.color.code])
      setCustom({ code: '', name: '', hex: '#8a5a3b', family: 'warm' })
      setShowCustom(false)
      notify('Colour added to the catalogue.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not add the colour.', 'error')
    } finally {
      setSavingColor(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Colour studio"
        title="Build your braid colour"
        intro="Pick up to three braid shades and a blend style. The swatch shows how the strands could look. Save the palette and take it to your braider."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Visual */}
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[2rem] bg-sand p-5">
            <div className="relative h-64 overflow-hidden rounded-3xl sm:h-80">
              <BraidSwatch codes={selected} className="h-full w-full" extra={extra} />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
                <p className="text-[10px] tracking-[0.18em] uppercase">{COLOR_MODES.find((m) => m.id === mode)?.label}</p>
                <p className="mt-1 font-display text-2xl">
                  {selectedColors.map((c) => c.name).join(' · ') || 'Choose a colour'}
                </p>
                <p className="mt-1 text-xs text-cream/70">{MODE_NOTES[mode]}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedColors.map((c) => (
                <span
                  key={c.code}
                  className="inline-flex items-center gap-2 rounded-full bg-cream/80 py-1 pr-3 pl-1 text-xs text-espresso"
                >
                  <span className="h-5 w-5 rounded-full border border-espresso/10" style={{ backgroundColor: c.hex }} />
                  {c.code} · {c.name}
                </span>
              ))}
            </div>
            <div className="mt-4 space-y-3 rounded-2xl bg-cream/70 p-4">
              <div>
                <p className="mb-2 text-[11px] tracking-[0.16em] text-clay-dark uppercase">Blend style</p>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={cx(
                        'rounded-full px-3 py-1.5 text-xs transition',
                        mode === m.id ? 'bg-espresso text-cream' : 'bg-white/80 text-mocha hover:text-espresso',
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-mocha/70">
                Screen colours are a guide. Ask your braider for a sample against your hair before you commit.
              </p>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Link to={`/studio/medium-knotless?colors=${colorQuery}`} className={buttonClass.primary}>
                <SparkleIcon className="h-4 w-4" /> Customise the braids
              </Link>
              <Link to={`/preview?colors=${colorQuery}`} className={buttonClass.secondary}>
                Preview on my photo <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-7">
          {/* Presets */}
          <section>
            <SectionHeading eyebrow="Ready-made" title="Colour combinations" />
            <div className="grid grid-cols-2 gap-2.5">
              {COLOR_COMBOS.map((combo) => {
                const active = combo.codes.join(',') === selected.join(',') && combo.mode === mode
                return (
                  <button
                    key={combo.id}
                    type="button"
                    onClick={() => applyCombo(combo.codes, combo.mode)}
                    className={cx(
                      'overflow-hidden rounded-2xl border text-left transition',
                      active ? 'border-espresso bg-white' : 'border-espresso/10 bg-white/60 hover:border-clay/40',
                    )}
                  >
                    <BraidSwatch codes={combo.codes} className="h-14 w-full" extra={extra} />
                    <div className="flex items-center justify-between gap-1 px-3 py-2">
                      <span className="text-xs leading-tight text-espresso">{combo.name}</span>
                      {active ? <CheckIcon className="h-3.5 w-3.5 shrink-0 text-clay-dark" /> : null}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Palette */}
          <section>
            <SectionHeading eyebrow="Braid extensions" title="Colour palette" />
            <div className="no-scrollbar -mx-5 mb-4 flex min-w-0 gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
              {[
                { id: 'all', label: 'All' },
                { id: 'natural', label: 'Natural' },
                { id: 'warm', label: 'Warm' },
                { id: 'bright', label: 'Blonde' },
                { id: 'vivid', label: 'Vivid' },
              ].map((f) => (
                <Chip key={f.id} active={family === f.id} onClick={() => setFamily(f.id)}>
                  {f.label}
                </Chip>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {filtered.map((color) => {
                const active = selected.includes(color.code)
                return (
                  <button
                    key={color.code}
                    type="button"
                    onClick={() => toggle(color.code)}
                    aria-pressed={active}
                    className={cx(
                      'group rounded-2xl border p-1.5 text-center transition',
                      active ? 'border-espresso bg-white' : 'border-transparent hover:border-espresso/15',
                    )}
                  >
                    <span
                      className="relative block aspect-square w-full rounded-xl border border-espresso/10"
                      style={{ backgroundColor: color.hex }}
                    >
                      {active ? (
                        <span className="absolute inset-0 grid place-items-center rounded-xl bg-espresso/25 text-cream">
                          <CheckIcon className="h-4 w-4" />
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1.5 block text-[11px] font-medium text-espresso">{color.code}</span>
                    <span className="block text-[9px] leading-tight text-mocha/70">{color.name}</span>
                  </button>
                )
              })}
            </div>

            <div className="mt-4">
              {!showCustom ? (
                <button
                  type="button"
                  onClick={() => setShowCustom(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-clay-dark hover:text-espresso"
                >
                  <PlusIcon className="h-4 w-4" /> Add a colour code from your braider
                </button>
              ) : (
                <div className="rounded-2xl border border-espresso/10 bg-white/70 p-4">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      value={custom.code}
                      onChange={(e) => setCustom({ ...custom, code: e.target.value.toUpperCase() })}
                      placeholder="Code, e.g. T1B/33"
                      className="rounded-xl border border-espresso/15 bg-white px-3 py-2 text-sm outline-none focus:border-clay"
                    />
                    <input
                      value={custom.name}
                      onChange={(e) => setCustom({ ...custom, name: e.target.value })}
                      placeholder="Name, e.g. Warm auburn"
                      className="rounded-xl border border-espresso/15 bg-white px-3 py-2 text-sm outline-none focus:border-clay"
                    />
                    <label className="flex items-center gap-2 rounded-xl border border-espresso/15 bg-white px-3 py-2 text-sm">
                      <input
                        type="color"
                        value={custom.hex}
                        onChange={(e) => setCustom({ ...custom, hex: e.target.value })}
                        className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                      />
                      {custom.hex}
                    </label>
                    <select
                      value={custom.family}
                      onChange={(e) => setCustom({ ...custom, family: e.target.value })}
                      className="rounded-xl border border-espresso/15 bg-white px-3 py-2 text-sm outline-none focus:border-clay"
                    >
                      <option value="natural">Natural</option>
                      <option value="warm">Warm</option>
                      <option value="bright">Blonde</option>
                      <option value="vivid">Vivid</option>
                    </select>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <PrimaryButton onClick={addCustomColor} disabled={savingColor}>
                      {savingColor ? 'Adding…' : 'Add colour'}
                    </PrimaryButton>
                    <SecondaryButton onClick={() => setShowCustom(false)}>Cancel</SecondaryButton>
                  </div>
                  {!signedIn ? (
                    <p className="mt-2 text-xs text-mocha/70">Sign in to keep custom colours in the catalogue.</p>
                  ) : null}
                </div>
              )}
            </div>

            {selected.length >= MAX_COLORS ? (
              <Notice tone="info">
                <p>You can compare three shades at a time. Choose another to swap it in.</p>
              </Notice>
            ) : null}
          </section>

          <section className="rounded-3xl bg-sand/70 p-5">
            <h3 className="text-lg">Popular pairings</h3>
            <p className="mt-1 text-sm leading-relaxed text-mocha">
              Black with burgundy, black with honey blonde and ginger with auburn are the most requested mixes. Try
              them above, then preview the result on your own photo.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['1B', '99J', '27', '350', '33', '4'].map((code) => (
                <span key={code} className="flex items-center gap-1.5 rounded-full bg-cream/80 px-2.5 py-1 text-[11px]">
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-espresso/10"
                    style={{ backgroundColor: hexFor(code, extra) }}
                  />
                  {code}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
