import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FACE_SHAPES, LENGTHS, THICKNESSES } from '@shared/options.ts'
import { useApp } from '../lib/store.tsx'
import { api } from '../lib/api.ts'
import type { AiStatus, Analysis } from '../lib/types.ts'
import { TrashIcon, ScanIcon } from '../components/Icons.tsx'
import {
  EmptyState,
  Notice,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SectionHeading,
  Spinner,
  buttonClass,
  cx,
  inputClass,
} from '../components/ui.tsx'

export function Profile() {
  const { signedIn, me, loading, refresh, signOut, notify } = useApp()
  const navigate = useNavigate()
  const [analyses, setAnalyses] = useState<Analysis[] | null>(null)
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null)
  const [name, setName] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setName(me?.profile?.display_name ?? '')
  }, [me?.profile?.display_name])

  useEffect(() => {
    if (!signedIn) return
    api.analyses().then((d) => setAnalyses(d.analyses)).catch(() => setAnalyses([]))
    api.aiStatus().then(setAiStatus).catch(() => undefined)
  }, [signedIn])

  if (loading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <Spinner className="h-6 w-6 text-clay-dark" />
      </div>
    )
  }

  if (!signedIn) {
    return (
      <div>
        <PageHeader eyebrow="Profile" title="Your Braidly space" intro="Sign in to keep your analyses, saved styles and previews together." />
        <EmptyState
          title="No account signed in"
          body="Create an account or sign in. It takes a moment and keeps your photos private."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/signin?mode=signup&next=/profile" className={buttonClass.primary}>Create account</Link>
              <Link to="/signin?next=/profile" className={buttonClass.secondary}>Sign in</Link>
            </div>
          }
        />
      </div>
    )
  }

  const prefs = me?.preferences
  const shapeLabel = FACE_SHAPES.find((s) => s.id === prefs?.faceShape)?.label

  async function saveName() {
    setSavingName(true)
    try {
      await api.updateProfile(name)
      await refresh()
      notify('Profile updated.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update the profile.', 'error')
    } finally {
      setSavingName(false)
    }
  }

  async function correctShape(id: string, shape: string) {
    try {
      const data = await api.correctAnalysis(id, shape)
      setAnalyses((prev) => (prev ? prev.map((a) => (a.id === id ? data.analysis : a)) : prev))
      notify('Face shape updated.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update the face shape.', 'error')
    }
  }

  async function deleteAnalysis(id: string) {
    try {
      await api.deleteAnalysis(id)
      setAnalyses((prev) => (prev ? prev.filter((a) => a.id !== id) : prev))
      await refresh()
      notify('Analysis and photo deleted.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete the analysis.', 'error')
    }
  }

  async function deleteAllPhotos() {
    if (!window.confirm('Delete every photo, analysis and preview? This cannot be undone.')) return
    setDeleting(true)
    try {
      await api.deleteAllPhotos()
      setAnalyses([])
      await refresh()
      notify('All photos and analyses deleted.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete the photos.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function deleteAccount() {
    if (!window.confirm('Delete your account and all saved data? This cannot be undone.')) return
    setDeleting(true)
    try {
      await api.deleteAccount()
      await refresh()
      notify('Your account was deleted.')
      navigate('/')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete the account.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-9">
      <PageHeader eyebrow="Profile" title="Your Braidly space" intro="Manage your account, your hair preferences and the photos you shared." />

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Saved styles" value={me?.counts?.saved ?? 0} to="/saved" />
        <Stat label="Analyses" value={me?.counts?.analyses ?? 0} to="/scan" />
        <Stat label="Previews" value={me?.counts?.previews ?? 0} to="/saved?tab=previews" />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-espresso/10 bg-white/60 p-5">
          <h2 className="text-xl">Account</h2>
          <p className="mt-1 text-sm text-mocha">{me?.user?.email}</p>
          <label htmlFor="display-name" className="mt-4 mb-2 block text-sm font-medium">Display name</label>
          <div className="flex gap-2">
            <input id="display-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            <PrimaryButton onClick={saveName} disabled={savingName}>
              {savingName ? <Spinner className="h-4 w-4" /> : 'Save'}
            </PrimaryButton>
          </div>
          <button type="button" onClick={() => signOut().then(() => navigate('/'))} className="mt-4 text-sm text-mocha underline underline-offset-4 hover:text-espresso">
            Sign out
          </button>
        </div>

        <div className="rounded-3xl border border-espresso/10 bg-white/60 p-5">
          <h2 className="text-xl">Hair preferences</h2>
          {prefs ? (
            <div className="mt-2 space-y-2 text-sm text-mocha">
              <p>Face shape: <span className="text-espresso">{shapeLabel ?? 'Not set'}</span></p>
              <p>Length: <span className="text-espresso">{prefs.lengths.map((l) => LENGTHS.find((x) => x.id === l)?.label).join(', ') || 'Not set'}</span></p>
              <p>Thickness: <span className="text-espresso">{prefs.thicknesses.map((t) => THICKNESSES.find((x) => x.id === t)?.label).join(', ') || 'Not set'}</span></p>
              <p>Colours: <span className="text-espresso">{prefs.colors.join(', ') || 'Not set'}</span></p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-mocha">No preferences saved yet.</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/scan" className={buttonClass.secondary}>
              <ScanIcon className="h-4 w-4" /> Update preferences
            </Link>
            <Link to="/colour" className={buttonClass.secondary}>Colour studio</Link>
          </div>
        </div>
      </section>

      <section>
        <SectionHeading eyebrow="History" title="Your analyses" action={analyses?.length ? <span className="text-xs text-mocha/70">{analyses.length} saved</span> : undefined} />
        {analyses === null ? (
          <Spinner className="h-5 w-5 text-clay-dark" />
        ) : analyses.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {analyses.map((a) => (
              <div key={a.id} className="flex gap-3 rounded-2xl border border-espresso/10 bg-white/60 p-3">
                {a.photoUrl ? (
                  <img src={a.photoUrl} alt="Analysed photo" className="h-28 w-24 rounded-xl object-cover" />
                ) : (
                  <div className="grid h-28 w-24 place-items-center rounded-xl bg-sand text-[10px] text-mocha">No photo</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{FACE_SHAPES.find((s) => s.id === a.faceShape)?.label} face shape</p>
                  <p className="mt-0.5 text-[11px] text-mocha/70">
                    {new Date(a.createdAt).toLocaleDateString()} · {a.source === 'ai' ? 'AI estimate' : 'Your choice'}
                  </p>
                  <select
                    value={a.faceShape}
                    onChange={(e) => correctShape(a.id, e.target.value)}
                    aria-label="Change face shape"
                    className="mt-2 w-full rounded-lg border border-espresso/15 bg-white px-2 py-1 text-xs outline-none focus:border-clay"
                  >
                    {FACE_SHAPES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                  <div className="mt-2 flex items-center justify-between">
                    <Link to={`/preview?analysis=${a.id}`} className="text-xs font-medium text-clay-dark hover:text-espresso">
                      Preview braids
                    </Link>
                    <button type="button" onClick={() => deleteAnalysis(a.id)} aria-label="Delete analysis" className="text-mocha/60 hover:text-espresso">
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No analyses yet"
            body="Scan a photo or choose your face shape to get recommendations."
            action={<Link to="/scan" className={buttonClass.primary}>Start an analysis</Link>}
          />
        )}
      </section>

      <section className="space-y-3">
        <SectionHeading eyebrow="Privacy" title="Photos and data" />
        {aiStatus && !aiStatus.configured ? (
          <Notice tone="info" title="AI service not connected">
            <p>
              Photo analysis and hairstyle previews are switched off until a key is added. Add{' '}
              <code className="rounded bg-sand px-1">AI_API_KEY</code> in Project settings → Secrets, then restart the app.
              You can still choose your face shape by hand.
            </p>
          </Notice>
        ) : null}
        <div className="rounded-3xl border border-espresso/10 bg-white/60 p-5">
          <p className="text-sm leading-relaxed text-mocha">
            Your uploaded photos are stored privately and served only to you. Analysis history can be deleted at any
            time. We do not use your photo for identity recognition.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <SecondaryButton onClick={deleteAllPhotos} disabled={deleting}>
              <TrashIcon className="h-4 w-4" /> Delete all photos and analyses
            </SecondaryButton>
            <button
              type="button"
              onClick={deleteAccount}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-full border border-rose-deep/40 px-5 py-2.5 text-sm font-medium text-rose-deep transition hover:bg-rose/30 disabled:opacity-50"
            >
              Delete my account
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value, to }: { label: string; value: number; to: string }) {
  return (
    <Link to={to} className={cx('rounded-3xl bg-sand/70 p-5 transition hover:bg-sand')}>
      <p className="font-display text-3xl text-espresso">{value}</p>
      <p className="mt-1 text-[11px] tracking-[0.14em] text-mocha/70 uppercase">{label}</p>
    </Link>
  )
}
