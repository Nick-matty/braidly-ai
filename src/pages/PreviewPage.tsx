import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRAID_COLORS, LENGTHS, THICKNESSES, type Length, type Thickness } from '@shared/options.ts'
import { HAIRSTYLES, HAIRSTYLE_MAP } from '@shared/hairstyles.ts'
import { useApp } from '../lib/store.tsx'
import { api } from '../lib/api.ts'
import { downloadImage } from '../lib/image.ts'
import type { AiStatus, Analysis, Preview } from '../lib/types.ts'
import { BraidSwatch } from '../components/ColorBraid.tsx'
import { ArrowRightIcon, DownloadIcon, SparkleIcon, TrashIcon } from '../components/Icons.tsx'
import {
  Notice,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  Spinner,
  buttonClass,
  cx,
  inputClass,
} from '../components/ui.tsx'

export function PreviewPage() {
  const { signedIn, notify } = useApp()
  const [params] = useSearchParams()
  const [analyses, setAnalyses] = useState<Analysis[] | null>(null)
  const [previews, setPreviews] = useState<Preview[]>([])
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null)
  const [analysisId, setAnalysisId] = useState(params.get('analysis') ?? '')
  const [styleId, setStyleId] = useState(params.get('style') ?? 'medium-knotless')
  const [colors, setColors] = useState<string[]>((params.get('colors') ?? '1B').split(',').filter(Boolean).slice(0, 3))
  const [length, setLength] = useState<Length>((params.get('length') as Length) || 'mid-back')
  const [thickness, setThickness] = useState<Thickness>((params.get('thickness') as Thickness) || 'medium')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Preview | null>(null)

  const style = HAIRSTYLE_MAP[styleId]
  const analysis = analyses?.find((a) => a.id === analysisId) ?? null

  useEffect(() => {
    api.aiStatus().then(setAiStatus).catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!signedIn) return
    api
      .analyses()
      .then((data) => {
        const withPhotos = data.analyses.filter((a) => a.hasPhoto)
        setAnalyses(withPhotos)
        setAnalysisId((current) => current || withPhotos[0]?.id || '')
      })
      .catch(() => setAnalyses([]))
    api
      .previews()
      .then((data) => setPreviews(data.previews))
      .catch(() => setPreviews([]))
  }, [signedIn])

  const palette = useMemo(() => {
    const codes = new Set([...(style?.colors ?? []), '1B', '2', '27', '30', '350', '99J', '613'])
    return BRAID_COLORS.filter((c) => codes.has(c.code))
  }, [style])

  function toggleColor(code: string) {
    setColors((prev) => {
      if (prev.includes(code)) return prev.length === 1 ? prev : prev.filter((c) => c !== code)
      if (prev.length >= 3) return [...prev.slice(1), code]
      return [...prev, code]
    })
  }

  async function generate() {
    if (!analysisId) {
      setError('Choose a photo with an analysis first.')
      return
    }
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const data = await api.createPreview({ analysisId, hairstyleId: styleId, colors, length, thickness })
      setResult(data.preview)
      setPreviews((prev) => [data.preview, ...prev])
      notify('Preview ready.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The preview could not be generated.')
    } finally {
      setBusy(false)
    }
  }

  async function removePreview(id: string) {
    try {
      await api.deletePreview(id)
      setPreviews((prev) => prev.filter((p) => p.id !== id))
      if (result?.id === id) setResult(null)
      notify('Preview deleted.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete the preview.', 'error')
    }
  }

  if (!signedIn) {
    return (
      <div>
        <PageHeader eyebrow="Virtual preview" title="See the braids on your own photo" intro="Sign in to keep your photo private and save the previews you like." />
        <div className="rounded-3xl border border-espresso/10 bg-white/60 p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <img src="/images/boho.jpg" alt="Bohemian braids example" className="aspect-[4/5] w-full rounded-2xl object-cover" />
            <div className="flex flex-col justify-center">
              <h2 className="text-2xl">Your photo stays yours</h2>
              <p className="mt-2 text-sm leading-relaxed text-mocha">
                Previews are generated from a photo you already analysed. Your face is kept as it is — only the
                hairstyle changes.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/signin?next=/preview" className={buttonClass.primary}>Sign in</Link>
                <Link to="/scan" className={buttonClass.secondary}>Scan first</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Virtual hairstyle preview"
        title="Try the braids on"
        intro="Choose your photo, the braid style and the colour. The AI edits only the hair and keeps your face as it is."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-3xl border border-espresso/10 bg-white/60 p-4">
            <p className="mb-2 text-sm font-medium">1. Your photo</p>
            {analyses === null ? (
              <p className="text-sm text-mocha">Loading your photos…</p>
            ) : analyses.length === 0 ? (
              <Notice tone="info" title="No analysed photo yet">
                <p>Run a scan first, then come back to preview braids.</p>
                <Link to="/scan" className="font-medium text-clay-dark">
                  Go to AI scan
                </Link>
              </Notice>
            ) : (
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {analyses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAnalysisId(a.id)}
                    className={cx(
                      'relative shrink-0 overflow-hidden rounded-xl border-2 transition',
                      analysisId === a.id ? 'border-espresso' : 'border-transparent opacity-80',
                    )}
                  >
                    <img src={a.photoUrl ?? ''} alt="Analysed photo" className="h-24 w-20 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-espresso/10 bg-white/60 p-4">
            <label htmlFor="style" className="mb-2 block text-sm font-medium">
              2. Braid style
            </label>
            <select id="style" value={styleId} onChange={(e) => setStyleId(e.target.value)} className={inputClass}>
              {HAIRSTYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <div className="mt-3">
              <p className="mb-2 text-sm font-medium">3. Colour</p>
              <div className="flex flex-wrap gap-1.5">
                {palette.map((color) => (
                  <button
                    key={color.code}
                    type="button"
                    onClick={() => toggleColor(color.code)}
                    aria-pressed={colors.includes(color.code)}
                    className={cx(
                      'flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px]',
                      colors.includes(color.code)
                        ? 'border-espresso bg-espresso text-cream'
                        : 'border-espresso/15 bg-white/70 text-mocha',
                    )}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-white/30" style={{ backgroundColor: color.hex }} />
                    {color.code}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="length" className="mb-1 block text-xs text-mocha">Length</label>
                <select id="length" value={length} onChange={(e) => setLength(e.target.value as Length)} className={inputClass}>
                  {LENGTHS.map((l) => (
                    <option key={l.id} value={l.id}>{l.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="thickness" className="mb-1 block text-xs text-mocha">Thickness</label>
                <select id="thickness" value={thickness} onChange={(e) => setThickness(e.target.value as Thickness)} className={inputClass}>
                  {THICKNESSES.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-sand/60 p-2">
              <BraidSwatch codes={colors} className="h-10 w-10 rounded-lg" />
              <p className="text-[11px] leading-snug text-mocha">
                {colors.map((c) => BRAID_COLORS.find((x) => x.code === c)?.name ?? c).join(' + ')}
                <br />
                {LENGTHS.find((l) => l.id === length)?.label} · {THICKNESSES.find((t) => t.id === thickness)?.label}
              </p>
            </div>
            <PrimaryButton onClick={generate} disabled={busy || !analysisId} className="mt-3 w-full">
              {busy ? <Spinner className="h-4 w-4" /> : <SparkleIcon className="h-4 w-4" />}
              {busy ? 'Creating your preview…' : 'Generate preview'}
            </PrimaryButton>
            <p className="mt-2 text-[11px] leading-relaxed text-mocha/70">
              Generation can take up to a minute. The result is an illustration of the style, not a promise of the
              braider's exact finish.
            </p>
          </section>

          {aiStatus && !aiStatus.configured ? (
            <Notice tone="info" title="AI preview is not connected yet">
              <p>Preview generation needs an image-editing AI service. Until it is connected, no preview is made and nothing is simulated.</p>
              <p className="text-xs">
                Add <code className="rounded bg-sand px-1">AI_API_KEY</code> as a project secret and restart the app. Optional:{' '}
                <code className="rounded bg-sand px-1">AI_BASE_URL</code>,{' '}
                <code className="rounded bg-sand px-1">AI_IMAGE_MODEL</code>.
              </p>
            </Notice>
          ) : null}
          {error ? (
            <Notice tone="error" title="Preview failed">
              <p>{error}</p>
            </Notice>
          ) : null}
        </div>

        <div className="min-w-0 space-y-6">
          {busy ? (
            <div className="grid aspect-[4/5] w-full max-w-md place-items-center rounded-[2rem] bg-sand">
              <div className="text-center">
                <Spinner className="mx-auto h-8 w-8 text-clay-dark" />
                <p className="mt-3 text-sm text-espresso">Braid by braid…</p>
                <p className="text-xs text-mocha/70">Your face stays the same. Only the hair changes.</p>
              </div>
            </div>
          ) : result?.photoUrl && analysis?.photoUrl ? (
            <section className="rounded-[2rem] bg-sand p-4 sm:p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <figure>
                  <img src={analysis.photoUrl} alt="Your original photo" className="aspect-[4/5] w-full rounded-2xl object-cover" />
                  <figcaption className="mt-2 text-center text-[11px] tracking-[0.14em] text-mocha uppercase">Before</figcaption>
                </figure>
                <figure>
                  <img src={result.photoUrl} alt={`Preview of ${style?.name ?? 'braids'}`} className="aspect-[4/5] w-full rounded-2xl object-cover" />
                  <figcaption className="mt-2 text-center text-[11px] tracking-[0.14em] text-clay-dark uppercase">After · {style?.name}</figcaption>
                </figure>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <PrimaryButton onClick={() => result.photoUrl && downloadImage(result.photoUrl, `braidly-${styleId}.png`).catch(() => notify('Could not download the image.', 'error'))}>
                  <DownloadIcon className="h-4 w-4" /> Save image
                </PrimaryButton>
                <SecondaryButton onClick={() => { setResult(null); setStyleId(HAIRSTYLES[Math.floor(Math.random() * HAIRSTYLES.length)].id) }}>
                  Try another hairstyle
                </SecondaryButton>
                <SecondaryButton onClick={() => removePreview(result.id)}>
                  <TrashIcon className="h-4 w-4" /> Delete
                </SecondaryButton>
              </div>
            </section>
          ) : (
            <div className="grid aspect-[4/5] w-full max-w-md place-items-center rounded-[2rem] border border-dashed border-espresso/15 bg-white/40 p-8 text-center">
              <div>
                <BraidSwatch codes={colors} className="mx-auto h-24 w-24 rounded-full" />
                <h2 className="mt-4 text-xl">{style?.name ?? 'Choose a style'}</h2>
                <p className="mt-1 text-sm leading-relaxed text-mocha">
                  Your before-and-after preview appears here. Pick a photo on the left and generate.
                </p>
              </div>
            </div>
          )}

          <section>
            <div className="mb-3 flex items-end justify-between">
              <h2 className="text-2xl">Saved previews</h2>
              <Link to="/saved?tab=previews" className="inline-flex items-center gap-1 text-sm text-clay-dark hover:text-espresso">
                Manage <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            {previews.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previews.map((p) => (
                  <div key={p.id} className="group relative overflow-hidden rounded-2xl bg-sand">
                    {p.photoUrl ? (
                      <img src={p.photoUrl} alt={p.hairstyle?.name ?? 'Hairstyle preview'} className="aspect-[4/5] w-full object-cover" />
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/80 to-transparent p-2.5">
                      <p className="text-xs leading-tight text-cream">{p.hairstyle?.name}</p>
                      <p className="text-[10px] text-cream/65">
                        {p.colors.join(' + ')} · {p.length.replace('-', ' ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePreview(p.id)}
                      aria-label="Delete preview"
                      className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-cream/85 text-espresso"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-espresso/15 bg-white/40 px-5 py-6 text-sm text-mocha">
                Previews you generate are saved here.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
