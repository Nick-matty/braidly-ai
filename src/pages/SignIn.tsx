import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../lib/store.tsx'
import { Notice, PageHeader, PrimaryButton, Spinner, inputClass } from '../components/ui.tsx'

export function SignIn() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { signIn, signUp, signedIn } = useApp()
  const [mode, setMode] = useState<'signin' | 'signup'>(params.get('mode') === 'signup' ? 'signup' : 'signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const next = params.get('next') || '/'

  if (signedIn) {
    return (
      <div className="mx-auto max-w-md text-center">
        <PageHeader eyebrow="Account" title="You are signed in" />
        <Link to={next} className="inline-flex rounded-full bg-espresso px-6 py-3 text-sm text-cream">
          Continue
        </Link>
      </div>
    )
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signup') await signUp(email.trim(), password)
      else await signIn(email.trim(), password)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        eyebrow="Your account"
        title={mode === 'signup' ? 'Create your Braidly account' : 'Welcome back'}
        intro="Your photos, analysis results and saved styles stay private to you."
      />

      <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-sand/70 p-1">
        {(['signin', 'signup'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(null) }}
            className={`rounded-full py-2 text-sm transition ${mode === m ? 'bg-espresso text-cream' : 'text-mocha'}`}
          >
            {m === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-3 rounded-3xl border border-espresso/10 bg-white/60 p-5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
          <input
            id="password"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="At least 8 characters"
          />
        </div>
        {error ? (
          <Notice tone="error">
            <p>{error}</p>
          </Notice>
        ) : null}
        <PrimaryButton type="submit" disabled={busy} className="w-full">
          {busy ? <Spinner className="h-4 w-4" /> : null}
          {mode === 'signup' ? 'Create account' : 'Sign in'}
        </PrimaryButton>
      </form>

      <div className="mt-4 rounded-2xl bg-sand/60 p-4 text-xs leading-relaxed text-mocha">
        <p className="font-medium text-espresso">What you get</p>
        <p className="mt-1">Private photo analysis, saved braid ideas, colour combinations and photo previews. You can delete your photos or account at any time.</p>
      </div>
    </div>
  )
}
