import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BRAID_COLORS,
  FACE_SHAPES,
  LENGTHS,
  OCCASIONS,
  STYLE_TASTES,
  THICKNESSES,
  type FaceShape,
  type Length,
  type Occasion,
  type StyleTaste,
  type Thickness,
} from '@shared/options.ts'
import { recommendBraids, faceShapeGuidance } from '@shared/recommend.ts'
import { useApp } from '../lib/store.tsx'
import { api } from '../lib/api.ts'
import { captureVideo, fileToDataUrl } from '../lib/image.ts'
import type { AiStatus, Analysis } from '../lib/types.ts'
import { BraidSwatch } from '../components/ColorBraid.tsx'
import {
  CameraIcon,
  CheckIcon,
  CloseIcon,
  InfoIcon,
  ScanIcon,
  SparkleIcon,
  UploadIcon,
} from '../components/Icons.tsx'
import {
  Chip,
  EmptyState,
  Notice,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  Spinner,
  buttonClass,
  cx,
} from '../components/ui.tsx'

type PrefState = {
  lengths: Length[]
  thicknesses: Thickness[]
  colors: string[]
  occasions: Occasion[]
  tastes: StyleTaste[]
}

const EMPTY_PREFS: PrefState = { lengths: [], thicknesses: [], colors: [], occasions: [], tastes: [] }

export function Scan() {
  const { signedIn, me, savePrefs, notify, refresh } = useApp()
  const navigate = useNavigate()
  const [photo, setPhoto] = useState<string | null>(null)
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [setupIssue, setSetupIssue] = useState(false)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null)
  const [prefs, setPrefs] = useState<PrefState>(EMPTY_PREFS)
  const [manualShape, setManualShape] = useState<FaceShape | null>(null)
  const [showCorrection, setShowCorrection] = useState(false)
  const [visibleCount, setVisibleCount] = useState(5)
  const [savingPrefs, setSavingPrefs] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    api.aiStatus().then(setAiStatus).catch(() => setAiStatus(null))
  }, [])

  useEffect(() => {
    const p = me?.preferences
    if (p) {
      setPrefs({
        lengths: p.lengths ?? [],
        thicknesses: p.thicknesses ?? [],
        colors: p.colors ?? [],
        occasions: p.occasions ?? [],
        tastes: p.tastes ?? [],
      })
    }
  }, [me?.preferences])

  useEffect(() => {
    return () => stopCamera()
  }, [])

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  async function startCamera() {
    setCameraError(null)
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
      await new Promise((resolve) => setTimeout(resolve, 60))
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Camera access was blocked. Allow camera access in your browser, or upload a photo instead.'
          : 'The camera could not start on this device. Upload a photo instead.'
      setCameraError(message)
    }
  }

  function takePhoto() {
    if (!videoRef.current) return
    try {
      const shot = captureVideo(videoRef.current)
      setPhoto(shot)
      stopCamera()
    } catch (err) {
      setCameraError(err instanceof Error ? err.message : 'The photo could not be taken.')
    }
  }

  async function onFile(file?: File) {
    if (!file) return
    setError(null)
    try {
      const dataUrl = await fileToDataUrl(file)
      setPhoto(dataUrl)
      stopCamera()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The photo could not be read.')
    }
  }

  async function runAnalysis() {
    if (!photo || !signedIn) return
    setBusy(true)
    setError(null)
    setSetupIssue(false)
    try {
      const data = await api.createAnalysis({ image: photo, consent })
      setAnalysis(data.analysis)
      setShowCorrection(false)
      setVisibleCount(5)
      notify('Analysis ready. Here are your starting recommendations.')
    } catch (err) {
      const e = err as Error & { code?: string }
      setError(e.message)
      if (e.code === 'not_configured') setSetupIssue(true)
    } finally {
      setBusy(false)
    }
  }

  async function saveManualShape(shape: FaceShape) {
    if (!signedIn) {
      navigate('/signin?next=/scan')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const data = await api.createAnalysis({ manualFaceShape: shape })
      setAnalysis(data.analysis)
      setManualShape(null)
      setVisibleCount(5)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the face shape.')
    } finally {
      setBusy(false)
    }
  }

  async function correctShape(shape: FaceShape) {
    if (!analysis) return
    try {
      const data = await api.correctAnalysis(analysis.id, shape)
      setAnalysis(data.analysis)
      setShowCorrection(false)
      notify('Face shape updated. Recommendations refreshed.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update the shape.', 'error')
    }
  }

  async function persistPrefs() {
    if (!signedIn) {
      navigate('/signin?next=/scan')
      return
    }
    setSavingPrefs(true)
    try {
      await savePrefs({
        faceShape: analysis?.faceShape ?? null,
        lengths: prefs.lengths,
        thicknesses: prefs.thicknesses,
        colors: prefs.colors,
        occasions: prefs.occasions,
        tastes: prefs.tastes,
        parting: null,
        finish: null,
        styling: null,
      })
      notify('Preferences saved to your profile.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save preferences.', 'error')
    } finally {
      setSavingPrefs(false)
    }
  }

  const recommendations = useMemo(
    () =>
      recommendBraids(
        {
          faceShape: analysis?.faceShape ?? null,
          lengths: prefs.lengths,
          thicknesses: prefs.thicknesses,
          colors: prefs.colors,
          occasions: prefs.occasions,
          tastes: prefs.tastes,
        },
        12,
      ),
    [analysis, prefs],
  )

  const guidance = analysis ? faceShapeGuidance(analysis.faceShape) : null

  function reset() {
    setAnalysis(null)
    setPhoto(null)
    setError(null)
    setSetupIssue(false)
    stopCamera()
  }

  function toggle<T>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
  }

  if (!signedIn) {
    return (
      <div>
        <PageHeader
          eyebrow="AI hair analysis"
          title="Scan your face, then meet your braids"
          intro="A short photo check helps us estimate your face shape and suggest braid lines, lengths and colours. Your photo stays private."
        />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-sand">
            <img src="/images/cornrows.jpg" alt="Neat cornrows seen from behind" className="aspect-[4/5] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
              <p className="text-[10px] tracking-[0.18em] uppercase">How it works</p>
              <ol className="mt-2 space-y-1.5 text-sm">
                <li>1. Take a selfie or upload a photo.</li>
                <li>2. We estimate your face shape.</li>
                <li>3. You get braid ideas chosen for you.</li>
              </ol>
            </div>
          </div>
          <div className="flex flex-col justify-center rounded-3xl border border-espresso/10 bg-white/60 p-6">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-espresso text-cream">
              <ScanIcon className="h-5 w-5" />
            </span>
            <h2 className="text-2xl">An account keeps your photos private</h2>
            <p className="mt-3 text-sm leading-relaxed text-mocha">
              Analysis results and photos are stored on your account only. You can delete any photo or your full
              history at any time from your profile.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/signin?next=/scan&mode=signup" className={buttonClass.primary}>
                Create an account
              </Link>
              <Link to="/signin?next=/scan" className={buttonClass.secondary}>
                Sign in
              </Link>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-mocha/70">
              Face shape is an estimate. You can always choose the shape yourself instead.
            </p>
          </div>
        </div>
        <div className="mt-8">
          <SecondaryButton onClick={() => navigate('/explore')}>Browse braids without scanning</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="AI hair analysis"
        title={analysis ? 'Your braid recommendations' : 'Scan your face'}
        intro={
          analysis
            ? 'These ideas combine your face-shape estimate with your preferences. You can change either one.'
            : 'Use good, even light and look straight at the camera. Keep your hair away from your face if you can.'
        }
      />

      {!analysis ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <section className="min-w-0 rounded-[2rem] bg-sand p-4 sm:p-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-espresso">
              {photo ? (
                <img src={photo} alt="Your photo for analysis" className="h-full w-full object-cover" />
              ) : cameraOn ? (
                <video ref={videoRef} playsInline muted className="h-full w-full scale-x-[-1] object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-cream/80">
                  <span className="grid h-16 w-16 place-items-center rounded-full border border-cream/25">
                    <CameraIcon className="h-7 w-7" />
                  </span>
                  <p className="text-sm">Add a photo to start.</p>
                  <p className="max-w-xs text-xs leading-relaxed text-cream/60">
                    A clear, front-facing photo works best. We only use it to estimate face shape.
                  </p>
                </div>
              )}
              {!photo ? (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div
                    className={cx(
                      'h-[72%] w-[62%] rounded-[50%] border-2 border-dashed transition',
                      cameraOn ? 'border-cream/70' : 'border-cream/20',
                    )}
                  />
                </div>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {!photo ? (
                <>
                  {cameraOn ? (
                    <>
                      <PrimaryButton onClick={takePhoto} className="flex-1">
                        <CameraIcon className="h-4 w-4" /> Take photo
                      </PrimaryButton>
                      <SecondaryButton onClick={stopCamera}>Cancel</SecondaryButton>
                    </>
                  ) : (
                    <>
                      <PrimaryButton onClick={startCamera} className="flex-1">
                        <CameraIcon className="h-4 w-4" /> Use camera
                      </PrimaryButton>
                      <SecondaryButton onClick={() => fileRef.current?.click()} className="flex-1">
                        <UploadIcon className="h-4 w-4" /> Upload photo
                      </SecondaryButton>
                    </>
                  )}
                </>
              ) : (
                <>
                  <SecondaryButton onClick={() => { setPhoto(null); setError(null) }} className="flex-1">
                    Choose another photo
                  </SecondaryButton>
                  {!cameraOn ? (
                    <SecondaryButton onClick={startCamera} className="flex-1">
                      <CameraIcon className="h-4 w-4" /> Retake
                    </SecondaryButton>
                  ) : null}
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </div>
            {cameraError ? <p className="mt-3 text-sm text-rose-deep">{cameraError}</p> : null}

            {photo ? (
              <label className="mt-4 flex items-start gap-3 rounded-2xl bg-cream/70 p-4 text-sm leading-relaxed text-mocha">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#2e241e]"
                />
                <span>
                  I agree that Braidly AI may send this photo to the AI service to estimate my face shape. I can delete
                  the photo and the result at any time.
                </span>
              </label>
            ) : null}

            <PrimaryButton onClick={runAnalysis} disabled={!photo || !consent || busy} className="mt-3 w-full">
              {busy ? <Spinner className="h-4 w-4" /> : <SparkleIcon className="h-4 w-4" />}
              {busy ? 'Analysing your photo…' : 'Analyse my photo'}
            </PrimaryButton>
          </section>

          <aside className="space-y-4">
            {aiStatus && !aiStatus.configured ? (
              <Notice tone="info" title="AI analysis is not connected yet">
                <p>
                  Photo analysis needs a vision-capable AI service. The app will not invent a result. You can still
                  choose your face shape below and get recommendations.
                </p>
                <p className="text-xs leading-relaxed">
                  To connect it, add your key as a project secret named <code className="rounded bg-sand px-1">AI_API_KEY</code>,
                  then restart the app. Optional: <code className="rounded bg-sand px-1">AI_BASE_URL</code>,{' '}
                  <code className="rounded bg-sand px-1">AI_VISION_MODEL</code>,{' '}
                  <code className="rounded bg-sand px-1">AI_IMAGE_MODEL</code>.
                </p>
              </Notice>
            ) : null}

            {error ? (
              <Notice tone="error" title="The analysis did not complete">
                <p>{error}</p>
                {setupIssue ? <p>Add the AI key as a project secret, then try again. Your photo was not stored.</p> : null}
              </Notice>
            ) : null}

            <div className="rounded-3xl border border-espresso/10 bg-white/60 p-5">
              <h2 className="text-xl">Already know your face shape?</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-mocha">
                Choose it yourself. This is just as valid as an AI estimate and needs no photo.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {FACE_SHAPES.map((shape) => (
                  <Chip key={shape.id} active={manualShape === shape.id} onClick={() => setManualShape(shape.id)}>
                    {shape.label}
                  </Chip>
                ))}
              </div>
              <SecondaryButton
                onClick={() => manualShape && saveManualShape(manualShape)}
                disabled={!manualShape || busy}
                className="mt-4 w-full"
              >
                {busy ? <Spinner className="h-4 w-4" /> : <CheckIcon className="h-4 w-4" />} Use this shape
              </SecondaryButton>
            </div>

            <div className="rounded-3xl bg-sand/70 p-5">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-medium">
                <InfoIcon className="h-4 w-4" /> About your photo
              </h3>
              <ul className="space-y-2 text-xs leading-relaxed text-mocha">
                <li>We estimate visible facial geometry only.</li>
                <li>We do not judge beauty, guess identity or infer personal traits.</li>
                <li>Your photo is private to your account and can be deleted at any time.</li>
                <li>Every face shape has many styles that work.</li>
              </ul>
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-8">
          <section className="grid gap-5 rounded-[2rem] bg-sand p-5 sm:grid-cols-[minmax(0,220px)_1fr] sm:p-6">
            {analysis.photoUrl ? (
              <img
                src={analysis.photoUrl}
                alt="Your analysed photo"
                className="aspect-[4/5] w-full rounded-2xl object-cover sm:w-[220px]"
              />
            ) : (
              <div className="grid aspect-[4/5] w-full place-items-center rounded-2xl bg-cream/70 text-center text-sm text-mocha sm:w-[220px]">
                Manual face shape
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-espresso px-3 py-1 text-[10px] tracking-[0.16em] text-cream uppercase">
                  {analysis.source === 'ai' ? 'AI estimate' : 'Your choice'}
                </span>
                {analysis.confidence !== null && analysis.source === 'ai' ? (
                  <span className="text-xs text-mocha/80">
                    Confidence {Math.round(analysis.confidence * 100)}%
                  </span>
                ) : null}
              </div>
              <h2 className="mt-3 font-display text-3xl text-espresso">
                {FACE_SHAPES.find((s) => s.id === analysis.faceShape)?.label} face shape
              </h2>
              {guidance ? <p className="mt-1 text-sm text-mocha">{guidance.framing}</p> : null}
              {analysis.summary ? <p className="mt-3 text-sm leading-relaxed text-mocha">{analysis.summary}</p> : null}
              {analysis.observations.length ? (
                <ul className="mt-3 space-y-1 text-sm text-mocha">
                  {analysis.observations.map((o) => (
                    <li key={o}>· {o}</li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <SecondaryButton onClick={() => setShowCorrection((v) => !v)}>Change this estimate</SecondaryButton>
                <SecondaryButton onClick={reset}>New scan</SecondaryButton>
                <Link to="/preview" className={buttonClass.ghost}>
                  Try a hairstyle preview
                </Link>
              </div>
              {showCorrection ? (
                <div className="mt-4 rounded-2xl bg-cream/80 p-4">
                  <p className="mb-2 text-sm font-medium">Choose the shape that fits you best</p>
                  <div className="flex flex-wrap gap-2">
                    {FACE_SHAPES.map((shape) => (
                      <Chip
                        key={shape.id}
                        active={analysis.faceShape === shape.id}
                        onClick={() => correctShape(shape.id)}
                      >
                        {shape.label}
                      </Chip>
                    ))}
                  </div>
                </div>
              ) : null}
              <p className="mt-4 text-xs leading-relaxed text-mocha/70">
                An estimate from visible proportions, not a measurement. Many styles suit every shape — choose what
                makes you feel good.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-espresso/10 bg-white/60 p-5">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] tracking-[0.18em] text-clay uppercase">My preferences</p>
                <h2 className="mt-1 text-2xl">Fine-tune your braids</h2>
              </div>
              <button
                type="button"
                onClick={persistPrefs}
                disabled={savingPrefs}
                className="text-sm font-medium text-clay-dark hover:text-espresso"
              >
                {savingPrefs ? 'Saving…' : 'Save to profile'}
              </button>
            </div>
            <div className="space-y-4">
              <PrefGroup
                label="Length"
                options={LENGTHS.map((l) => ({ id: l.id, label: l.label }))}
                selected={prefs.lengths}
                onToggle={(v) => setPrefs({ ...prefs, lengths: toggle(prefs.lengths, v as Length) })}
              />
              <PrefGroup
                label="Thickness"
                options={THICKNESSES.map((t) => ({ id: t.id, label: t.label }))}
                selected={prefs.thicknesses}
                onToggle={(v) => setPrefs({ ...prefs, thicknesses: toggle(prefs.thicknesses, v as Thickness) })}
              />
              <PrefGroup
                label="Occasion"
                options={OCCASIONS.map((o) => ({ id: o.id, label: o.label }))}
                selected={prefs.occasions}
                onToggle={(v) => setPrefs({ ...prefs, occasions: toggle(prefs.occasions, v as Occasion) })}
              />
              <PrefGroup
                label="Style"
                options={STYLE_TASTES.map((s) => ({ id: s.id, label: s.label }))}
                selected={prefs.tastes}
                onToggle={(v) => setPrefs({ ...prefs, tastes: toggle(prefs.tastes, v as StyleTaste) })}
              />
              <div>
                <p className="mb-2 text-sm font-medium">Colour</p>
                <div className="flex flex-wrap gap-2">
                  {BRAID_COLORS.slice(0, 10).map((color) => {
                    const active = prefs.colors.includes(color.code)
                    return (
                      <button
                        key={color.code}
                        type="button"
                        onClick={() => setPrefs({ ...prefs, colors: toggle(prefs.colors, color.code) })}
                        className={cx(
                          'flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs transition',
                          active ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 bg-white/70 text-mocha',
                        )}
                      >
                        <span className="h-4 w-4 rounded-full border border-white/40" style={{ backgroundColor: color.hex }} />
                        {color.code}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] tracking-[0.18em] text-clay uppercase">Recommended for you</p>
                <h2 className="mt-1 text-2xl">Braid ideas that fit</h2>
              </div>
              <p className="text-xs text-mocha/70">Ranked by shape, length, colour and occasion</p>
            </div>
            <div className="space-y-3">
              {recommendations.slice(0, visibleCount).map((rec) => (
                <article
                  key={rec.hairstyle.id}
                  className="flex flex-col gap-4 rounded-3xl border border-espresso/10 bg-white/60 p-3 sm:flex-row"
                >
                  <Link to={`/style/${rec.hairstyle.id}`} className="shrink-0">
                    <img
                      src={rec.hairstyle.image}
                      alt={rec.hairstyle.name}
                      loading="lazy"
                      className="h-40 w-full rounded-2xl object-cover sm:h-36 sm:w-32"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl leading-tight text-espresso">{rec.hairstyle.name}</h3>
                      <span className="rounded-full bg-sand px-2.5 py-1 text-[10px] font-medium text-clay-dark">
                        Match {Math.min(99, Math.round(rec.score * 9))}%
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-mocha">
                      <span className="rounded-full bg-sand px-2 py-0.5">{rec.color}</span>
                      <span className="rounded-full bg-sand px-2 py-0.5">{rec.length.replace('-', ' ')}</span>
                      <span className="rounded-full bg-sand px-2 py-0.5">{rec.thickness}</span>
                      <span className="rounded-full bg-sand px-2 py-0.5">{rec.parting.replace('-', ' ')} part</span>
                      <span className="rounded-full bg-sand px-2 py-0.5">{rec.finish.replace('-', ' ')}</span>
                    </div>
                    <ul className="mt-2.5 space-y-1 text-[13px] leading-relaxed text-mocha">
                      {rec.reasons.slice(0, 3).map((r) => (
                        <li key={r} className="flex gap-1.5">
                          <span className="text-clay">·</span>
                          {r}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Link
                        to={`/preview?style=${rec.hairstyle.id}&analysis=${analysis.id}&colors=${rec.color}&length=${rec.length}&thickness=${rec.thickness}`}
                        className="rounded-full bg-espresso px-3.5 py-1.5 text-xs font-medium text-cream hover:bg-mocha"
                      >
                        Preview on my photo
                      </Link>
                      <Link
                        to={`/studio/${rec.hairstyle.id}`}
                        className="rounded-full border border-espresso/15 px-3.5 py-1.5 text-xs font-medium text-espresso hover:border-espresso/30"
                      >
                        Customise
                      </Link>
                      <div className="flex items-center gap-1.5 text-[11px] text-mocha/70">
                        <BraidSwatch codes={[rec.color]} className="h-4 w-4 rounded-full" />
                        {rec.alternatives.length ? `Also try: ${rec.alternatives.join(', ')}` : ''}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {visibleCount < Math.min(12, recommendations.length) ? (
              <PrimaryButton onClick={() => setVisibleCount(12)} className="mt-5 w-full sm:w-auto">
                Show more hairstyles <span className="ml-1 text-cream/60">(+{Math.min(12, recommendations.length) - visibleCount})</span>
              </PrimaryButton>
            ) : null}
            {recommendations.length === 0 ? (
              <EmptyState title="No matches yet" body="Add a length or style preference above to get recommendations." />
            ) : null}
          </section>
        </div>
      )}

      {busy && !analysis ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-espresso/40 p-6 backdrop-blur-sm">
          <div className="flex max-w-xs flex-col items-center gap-3 rounded-3xl bg-cream p-6 text-center">
            <Spinner className="h-7 w-7 text-clay-dark" />
            <p className="text-sm text-espresso">Reading the visible proportions in your photo…</p>
            <p className="text-xs text-mocha/70">This usually takes a few seconds.</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function PrefGroup({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string
  options: { id: string; label: string }[]
  selected: string[]
  onToggle: (id: string) => void
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o.id} active={selected.includes(o.id)} onClick={() => onToggle(o.id)}>
            {o.label}
          </Chip>
        ))}
      </div>
    </div>
  )
}
