import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { HAIRSTYLES, HAIRSTYLE_MAP } from '@shared/hairstyles.ts'
import { BRAID_COLORS, FACE_SHAPES, FINISHES, LENGTHS, PARTINGS, THICKNESSES } from '@shared/options.ts'
import { useApp } from '../lib/store.tsx'
import { recordRecent } from '../lib/local.ts'
import { api } from '../lib/api.ts'
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, HeartIcon, PlusIcon, ShareIcon, SparkleIcon } from '../components/Icons.tsx'
import { ColorDots } from '../components/ColorBraid.tsx'
import { HairstyleRow } from '../components/HairstyleCard.tsx'
import { EmptyState, Notice, PrimaryButton, SecondaryButton, buttonClass, cx } from '../components/ui.tsx'
import type { Board } from '../lib/types.ts'

export function HairstyleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const style = id ? HAIRSTYLE_MAP[id] : undefined
  const { savedIds, toggleSaved, signedIn, notify } = useApp()
  const [boards, setBoards] = useState<Board[] | null>(null)
  const [showBoards, setShowBoards] = useState(false)
  const [newBoard, setNewBoard] = useState('')

  useEffect(() => {
    if (style) recordRecent(style.id)
  }, [style])

  const similar = useMemo(() => {
    if (!style) return []
    const sameCategory = HAIRSTYLES.filter((s) => s.category === style.category && s.id !== style.id)
    const sharedTaste = HAIRSTYLES.filter(
      (s) => s.id !== style.id && s.tastes.some((t) => style.tastes.includes(t)),
    )
    return [...sameCategory, ...sharedTaste.filter((s) => !sameCategory.includes(s))].slice(0, 6)
  }, [style])

  if (!style) {
    return <EmptyState title="Style not found" body="This hairstyle is not in the catalogue." action={<Link to="/explore" className={buttonClass.secondary}>Back to explore</Link>} />
  }

  const saved = savedIds.has(style.id)

  async function onSave() {
    if (!signedIn) {
      notify('Sign in to save hairstyles.', 'error')
      navigate('/signin?next=/style/' + style!.id)
      return
    }
    try {
      await toggleSaved(style!.id)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save this style.', 'error')
    }
  }

  async function onShare() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: `${style!.name} — Braidly AI`, text: style!.description, url })
      } else {
        await navigator.clipboard.writeText(url)
        notify('Link copied. Share it with your braider.')
      }
    } catch {
      notify('The link could not be shared.', 'error')
    }
  }

  async function openBoards() {
    if (!signedIn) {
      navigate('/signin?next=/style/' + style!.id)
      return
    }
    setShowBoards(true)
    if (boards === null) {
      try {
        const data = await api.boards()
        setBoards(data.boards)
      } catch {
        setBoards([])
      }
    }
  }

  async function addToBoard(boardId: string) {
    try {
      await api.addToBoard(boardId, style!.id)
      notify('Added to your board.')
      const data = await api.boards()
      setBoards(data.boards)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not add to the board.', 'error')
    }
  }

  async function createBoard() {
    const name = newBoard.trim()
    if (!name) return
    try {
      const data = await api.createBoard(name)
      setNewBoard('')
      await api.addToBoard(data.board.id, style!.id)
      const boardsData = await api.boards()
      setBoards(boardsData.boards)
      notify('Board created and style added.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create the board.', 'error')
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-mocha transition hover:text-espresso"
      >
        <ArrowLeftIcon className="h-4 w-4" /> Back
      </button>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[2rem] bg-sand">
            <img src={style.image} alt={`${style.name} hairstyle`} className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onSave}
              className={cx(
                'flex flex-1 items-center justify-center gap-2 rounded-full border py-3 text-sm font-medium transition',
                saved ? 'border-rose-deep bg-rose text-espresso' : 'border-espresso/15 bg-white/70 text-espresso hover:border-espresso/30',
              )}
            >
              <HeartIcon className="h-4 w-4" filled={saved} /> {saved ? 'Saved' : 'Save'}
            </button>
            <button type="button" onClick={onShare} className={cx(buttonClass.secondary, 'flex-1')}>
              <ShareIcon className="h-4 w-4" /> Share
            </button>
            <button type="button" onClick={openBoards} aria-label="Add to inspiration board" className={cx(buttonClass.secondary, 'flex-1')}>
              <PlusIcon className="h-4 w-4" /> Board
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <p className="mb-2 text-[11px] tracking-[0.2em] text-clay uppercase">{style.categoryLabel}</p>
          <h1 className="font-display text-4xl leading-[1.05] text-espresso">{style.name}</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-mocha">{style.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <InfoTile label="Install time" value={style.installTime} />
            <InfoTile label="Best for" value={style.faceShapes.map((f) => FACE_SHAPES.find((x) => x.id === f)?.label).filter(Boolean).slice(0, 3).join(' · ')} />
          </div>

          <div className="mt-6 space-y-5 rounded-3xl border border-espresso/10 bg-white/60 p-5">
            <Row label="Lengths" values={style.lengths.map((l) => LENGTHS.find((x) => x.id === l)?.label ?? l)} />
            <Row label="Thickness" values={style.thicknesses.map((t) => THICKNESSES.find((x) => x.id === t)?.label ?? t)} />
            <Row label="Partings" values={style.partings.map((p) => PARTINGS.find((x) => x.id === p)?.label ?? p)} />
            <Row label="Finishing" values={style.finishes.map((f) => FINISHES.find((x) => x.id === f)?.label ?? f)} />
            <div>
              <p className="mb-2 text-[11px] tracking-[0.16em] text-mocha/70 uppercase">Colour options</p>
              <div className="flex flex-wrap items-center gap-2">
                <ColorDots codes={style.colors.slice(0, 6)} />
                <span className="text-sm text-mocha">
                  {style.colors
                    .slice(0, 4)
                    .map((c) => BRAID_COLORS.find((x) => x.code === c)?.name ?? c)
                    .join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="mb-2 text-lg">Maintenance</h2>
            <p className="text-sm leading-relaxed text-mocha">{style.maintenance}</p>
          </div>

          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <PrimaryButton onClick={() => navigate(`/studio/${style.id}`)} className="flex-1">
              <SparkleIcon className="h-4 w-4" /> Customise this look
            </PrimaryButton>
            <SecondaryButton onClick={() => navigate(`/preview?style=${style.id}`)} className="flex-1">
              Preview on my photo <ArrowRightIcon className="h-4 w-4" />
            </SecondaryButton>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-mocha/70">
            Face shape is only one guide. Comfort, hair health and your own taste matter most.
          </p>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl">Similar styles</h2>
        <HairstyleRow styles={similar} />
      </section>

      {showBoards ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/40 p-0 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="w-full max-w-md rounded-t-3xl bg-cream p-5 sm:rounded-3xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl">Save to a board</h2>
              <button type="button" onClick={() => setShowBoards(false)} className="text-sm text-mocha hover:text-espresso">
                Close
              </button>
            </div>
            {boards === null ? (
              <p className="text-sm text-mocha">Loading boards…</p>
            ) : (
              <div className="space-y-2">
                {boards.map((board) => {
                  const has = board.hairstyles.some((s) => s.id === style.id)
                  return (
                    <button
                      key={board.id}
                      type="button"
                      onClick={() => addToBoard(board.id)}
                      className="flex w-full items-center justify-between rounded-2xl border border-espresso/10 bg-white/70 px-4 py-3 text-left text-sm transition hover:border-clay/40"
                    >
                      <span>
                        {board.name}
                        <span className="ml-2 text-xs text-mocha/70">
                          {board.hairstyles.length} {board.hairstyles.length === 1 ? 'style' : 'styles'}
                        </span>
                      </span>
                      {has ? <CheckIcon className="h-4 w-4 text-clay-dark" /> : <PlusIcon className="h-4 w-4 text-mocha" />}
                    </button>
                  )
                })}
                <div className="flex gap-2 pt-2">
                  <input
                    value={newBoard}
                    onChange={(e) => setNewBoard(e.target.value)}
                    placeholder="New board name"
                    className="flex-1 rounded-2xl border border-espresso/15 bg-white/80 px-4 py-2.5 text-sm outline-none focus:border-clay"
                  />
                  <button type="button" onClick={createBoard} className={buttonClass.primary}>
                    Create
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-sand/70 px-4 py-3">
      <p className="text-[10px] tracking-[0.15em] text-clay-dark uppercase">{label}</p>
      <p className="mt-1 text-sm leading-snug text-espresso">{value}</p>
    </div>
  )
}

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <div>
      <p className="mb-2 text-[11px] tracking-[0.16em] text-mocha/70 uppercase">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span key={v} className="rounded-full bg-sand px-3 py-1 text-xs text-espresso">
            {v}
          </span>
        ))}
      </div>
    </div>
  )
}
