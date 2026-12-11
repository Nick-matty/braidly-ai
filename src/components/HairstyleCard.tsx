import { Link } from 'react-router-dom'
import type { Hairstyle } from '@shared/hairstyles.ts'
import { useApp } from '../lib/store.tsx'
import { useNavigate } from 'react-router-dom'
import { HeartIcon } from './Icons.tsx'
import { cx } from './ui.tsx'

export function HairstyleCard({
  style,
  className,
  showSave = true,
  aspect = 'portrait',
}: {
  style: Hairstyle
  className?: string
  showSave?: boolean
  aspect?: 'portrait' | 'square'
}) {
  const { savedIds, toggleSaved, signedIn, notify } = useApp()
  const navigate = useNavigate()
  const saved = savedIds.has(style.id)

  async function onSave() {
    if (!signedIn) {
      notify('Sign in to save hairstyles.', 'error')
      navigate('/signin')
      return
    }
    try {
      await toggleSaved(style.id)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save this style.', 'error')
    }
  }

  return (
    <div
      className={cx(
        'group relative overflow-hidden rounded-3xl bg-sand shadow-[0_10px_30px_-20px_rgba(46,36,30,0.5)]',
        className,
      )}
    >
      <Link to={`/style/${style.id}`} className="block">
        <div className={cx('relative w-full overflow-hidden', aspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-square')}>
          <img
            src={style.image}
            alt={`${style.name} hairstyle`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/5 to-transparent" />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="text-lg leading-snug text-cream">{style.name}</h3>
          <p className="mt-0.5 text-[11px] tracking-[0.12em] text-cream/70 uppercase">{style.categoryLabel}</p>
        </div>
      </Link>
      {showSave ? (
        <button
          type="button"
          onClick={onSave}
          aria-label={saved ? `Remove ${style.name} from favourites` : `Save ${style.name}`}
          aria-pressed={saved}
          className={cx(
            'absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition',
            saved ? 'bg-rose text-espresso' : 'bg-cream/85 text-espresso hover:bg-cream',
          )}
        >
          <HeartIcon className="h-4.5 w-4.5" filled={saved} />
        </button>
      ) : null}
    </div>
  )
}

export function HairstyleRow({ styles }: { styles: Hairstyle[] }) {
  return (
    <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
      {styles.map((style) => (
        <HairstyleCard key={style.id} style={style} className="w-[62%] shrink-0 snap-start sm:w-[42%] lg:w-[26%]" />
      ))}
    </div>
  )
}
