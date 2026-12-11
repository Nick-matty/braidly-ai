import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { HAIRSTYLE_MAP } from '@shared/hairstyles.ts'
import { LENGTHS, THICKNESSES } from '@shared/options.ts'
import { useApp } from '../lib/store.tsx'
import { api } from '../lib/api.ts'
import { getLooks, removeLook } from '../lib/local.ts'
import type { Board, CustomLook, Preview, SavedItem } from '../lib/types.ts'
import { downloadImage } from '../lib/image.ts'
import { HairstyleCard } from '../components/HairstyleCard.tsx'
import { BraidSwatch, ColorDots } from '../components/ColorBraid.tsx'
import { ArrowRightIcon, DownloadIcon, PlusIcon, TrashIcon } from '../components/Icons.tsx'
import {
  EmptyState,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  Spinner,
  buttonClass,
  cx,
  inputClass,
} from '../components/ui.tsx'

type Tab = 'styles' | 'boards' | 'previews' | 'looks'

const TABS: { id: Tab; label: string }[] = [
  { id: 'styles', label: 'Favourites' },
  { id: 'boards', label: 'Boards' },
  { id: 'previews', label: 'Previews' },
  { id: 'looks', label: 'Combinations' },
]

export function Saved() {
  const { signedIn, me, notify } = useApp()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'styles'
  const [saved, setSaved] = useState<SavedItem[] | null>(null)
  const [boards, setBoards] = useState<Board[]>([])
  const [previews, setPreviews] = useState<Preview[]>([])
  const [looks, setLooks] = useState<CustomLook[]>([])
  const [newBoard, setNewBoard] = useState('')

  useEffect(() => {
    if (!signedIn) {
      setSaved(null)
      return
    }
    api.saved().then((d) => setSaved(d.saved)).catch(() => setSaved([]))
    api.boards().then((d) => setBoards(d.boards)).catch(() => setBoards([]))
    api.previews().then((d) => setPreviews(d.previews)).catch(() => setPreviews([]))
    setLooks(getLooks(me?.user?.id))
  }, [signedIn, me?.user?.id])

  if (!signedIn) {
    return (
      <div>
        <PageHeader eyebrow="My hairstyles" title="Your braid library" intro="Keep favourites, boards, previews and custom looks in one place." />
        <EmptyState
          title="Sign in to open your library"
          body="Your saved styles and photos are private to your account."
          action={<Link to="/signin?next=/saved" className={buttonClass.primary}>Sign in or create an account</Link>}
        />
      </div>
    )
  }

  async function deletePreview(id: string) {
    try {
      await api.deletePreview(id)
      setPreviews((prev) => prev.filter((p) => p.id !== id))
      notify('Preview deleted.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete the preview.', 'error')
    }
  }

  async function removeFromBoard(boardId: string, styleId: string) {
    try {
      await api.removeFromBoard(boardId, styleId)
      setBoards((prev) =>
        prev.map((b) => (b.id === boardId ? { ...b, hairstyles: b.hairstyles.filter((s) => s.id !== styleId) } : b)),
      )
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not remove the style.', 'error')
    }
  }

  async function createBoard() {
    const name = newBoard.trim()
    if (!name) return
    try {
      const data = await api.createBoard(name)
      setBoards((prev) => [...prev, data.board])
      setNewBoard('')
      notify('Board created.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create the board.', 'error')
    }
  }

  async function deleteBoard(id: string) {
    try {
      await api.deleteBoard(id)
      setBoards((prev) => prev.filter((b) => b.id !== id))
      notify('Board deleted.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete the board.', 'error')
    }
  }

  return (
    <div>
      <PageHeader eyebrow="My hairstyles" title="Your braid library" intro="Everything you saved, in one brief you can show your braider." />

      <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setParams({ tab: t.id }, { replace: true })}
            className={cx(
              'shrink-0 rounded-full px-4 py-2 text-sm transition',
              tab === t.id ? 'bg-espresso text-cream' : 'bg-sand/70 text-mocha hover:text-espresso',
            )}
          >
            {t.label}
            {t.id === 'styles' && saved ? ` (${saved.length})` : ''}
            {t.id === 'previews' && previews.length ? ` (${previews.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'styles' ? (
        saved === null ? (
          <Spinner className="h-6 w-6 text-clay-dark" />
        ) : saved.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {saved.map((item) => (
              <HairstyleCard key={item.hairstyle_id} style={item.hairstyle} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No favourites yet"
            body="Tap the heart on any hairstyle to keep it here."
            action={<Link to="/explore" className={buttonClass.primary}>Explore the catalogue</Link>}
          />
        )
      ) : null}

      {tab === 'boards' ? (
        <div className="space-y-6">
          {boards.map((board) => (
            <section key={board.id} className="rounded-3xl border border-espresso/10 bg-white/50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl text-espresso">{board.name}</h2>
                  <p className="text-xs text-mocha/70">
                    {board.hairstyles.length} {board.hairstyles.length === 1 ? 'style' : 'styles'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBoard(board.id)}
                  aria-label={`Delete ${board.name}`}
                  className="text-mocha/60 hover:text-espresso"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              {board.hairstyles.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {board.hairstyles.map((style) => (
                    <div key={style.id} className="group relative">
                      <Link to={`/style/${style.id}`} className="block overflow-hidden rounded-2xl bg-sand">
                        <img src={style.image} alt={style.name} loading="lazy" className="aspect-square w-full object-cover" />
                      </Link>
                      <p className="mt-1.5 text-xs font-medium text-espresso">{style.name}</p>
                      <button
                        type="button"
                        onClick={() => removeFromBoard(board.id, style.id)}
                        aria-label={`Remove ${style.name}`}
                        className="absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-full bg-cream/85 text-espresso"
                      >
                        <TrashIcon className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-mocha">This board is empty. Add styles from any hairstyle page.</p>
              )}
            </section>
          ))}
          <div className="flex gap-2 rounded-3xl border border-dashed border-espresso/20 p-4">
            <input
              value={newBoard}
              onChange={(e) => setNewBoard(e.target.value)}
              placeholder="New board, e.g. Wedding ideas"
              className={inputClass}
            />
            <PrimaryButton onClick={createBoard}>
              <PlusIcon className="h-4 w-4" /> Create
            </PrimaryButton>
          </div>
        </div>
      ) : null}

      {tab === 'previews' ? (
        previews.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {previews.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-2xl border border-espresso/10 bg-white/60">
                {p.photoUrl ? (
                  <img src={p.photoUrl} alt={p.hairstyle?.name ?? 'Preview'} className="aspect-[4/5] w-full object-cover" />
                ) : null}
                <div className="p-3">
                  <p className="text-sm font-medium">{p.hairstyle?.name ?? 'Hairstyle'}</p>
                  <p className="mt-0.5 text-[11px] text-mocha">
                    {p.colors.join(' + ')} · {LENGTHS.find((l) => l.id === p.length)?.label} ·{' '}
                    {THICKNESSES.find((t) => t.id === p.thickness)?.label}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => p.photoUrl && downloadImage(p.photoUrl, `braidly-${p.id}.png`).catch(() => notify('Could not download.', 'error'))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-clay-dark hover:text-espresso"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePreview(p.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-mocha/70 hover:text-espresso"
                    >
                      <TrashIcon className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No previews yet"
            body="Generate a hairstyle preview from one of your analysed photos."
            action={<Link to="/preview" className={buttonClass.primary}>Try a preview</Link>}
          />
        )
      ) : null}

      {tab === 'looks' ? (
        looks.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {looks.map((look, index) => {
              const style = HAIRSTYLE_MAP[look.hairstyleId]
              if (!style) return null
              return (
                <div key={`${look.hairstyleId}-${index}`} className="rounded-3xl border border-espresso/10 bg-white/60 p-3">
                  <BraidSwatch codes={look.colors} className="h-20 w-full" />
                  <div className="mt-2 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{style.name}</p>
                      <p className="mt-0.5 text-[11px] text-mocha">
                        {LENGTHS.find((l) => l.id === look.length)?.label} · {THICKNESSES.find((t) => t.id === look.thickness)?.label}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <ColorDots codes={look.colors} />
                        <span className="text-[10px] text-mocha/70">{look.colors.join(' + ')}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => me?.user && setLooks(removeLook(me.user.id, index))}
                      aria-label="Delete combination"
                      className="text-mocha/60 hover:text-espresso"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <Link
                    to={`/preview?style=${look.hairstyleId}&colors=${look.colors.join(',')}&length=${look.length}&thickness=${look.thickness}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-clay-dark hover:text-espresso"
                  >
                    Preview this look <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )
            })}
          </div>
        ) : (
          <EmptyState
            title="No saved combinations"
            body="Use the design studio to set a length, parting, finish and colour, then save the combination."
            action={<Link to="/explore" className={buttonClass.primary}>Find a style to customise</Link>}
          />
        )
      ) : null}

      <div className="mt-10 rounded-3xl bg-sand/70 p-5 text-sm leading-relaxed text-mocha">
        <p className="font-medium text-espresso">A note for your braider</p>
        <p className="mt-1">
          Your saved previews and combinations show the length, thickness and colour you like. They are a starting
          point for a conversation, not an exact promise of the final result.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/preview" className={buttonClass.secondary}>New preview</Link>
          <SecondaryButton onClick={() => setParams({ tab: 'boards' }, { replace: true })}>Organise boards</SecondaryButton>
        </div>
      </div>
    </div>
  )
}
