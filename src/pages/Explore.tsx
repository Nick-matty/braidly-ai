import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CATEGORIES, DISCOVER_COLLECTIONS, HAIRSTYLES } from '@shared/hairstyles.ts'
import { HairstyleCard } from '../components/HairstyleCard.tsx'
import { Chip, EmptyState, PageHeader, cx } from '../components/ui.tsx'
import { CloseIcon } from '../components/Icons.tsx'

export function Explore() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const collection = params.get('collection') ?? ''
  const [query, setQuery] = useState(params.get('q') ?? '')

  const activeCollection = DISCOVER_COLLECTIONS.find((c) => c.id === collection)

  const styles = useMemo(() => {
    let list = HAIRSTYLES
    if (category) list = list.filter((s) => s.category === category)
    if (activeCollection) list = list.filter(activeCollection.match)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter((s) =>
        [s.name, s.description, s.categoryLabel, ...s.tags, ...s.occasions].join(' ').toLowerCase().includes(q),
      )
    }
    return list
  }, [category, activeCollection, query])

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const activeCat = CATEGORIES.find((c) => c.id === category)
  const hasFilters = Boolean(category || collection || query)

  return (
    <div>
      <PageHeader
        eyebrow="Explore braids"
        title={activeCollection ? activeCollection.name : activeCat ? activeCat.name : 'The braid catalogue'}
        intro={
          activeCollection
            ? activeCollection.blurb
            : activeCat
              ? activeCat.blurb
              : 'Search by name, browse by category, or follow a collection. Every style has a detail page with lengths, colours and install times.'
        }
      />

      <div className="mb-5">
        <label htmlFor="search" className="sr-only">
          Search hairstyles
        </label>
        <div className="relative">
          <input
            id="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search knotless, Fulani, bob, wedding…"
            className="w-full rounded-full border border-espresso/12 bg-white/80 py-3.5 pr-11 pl-5 text-sm text-espresso outline-none transition placeholder:text-mocha/50 focus:border-clay focus:ring-2 focus:ring-clay/20"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-4 -translate-y-1/2 text-mocha hover:text-espresso"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="no-scrollbar -mx-5 mb-3 flex gap-2 overflow-x-auto px-5">
        <Chip active={!category && !collection} onClick={() => setParams(new URLSearchParams())}>
          All styles
        </Chip>
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat.id}
            active={category === cat.id}
            onClick={() => {
              const next = new URLSearchParams(params)
              if (category === cat.id) next.delete('category')
              else next.set('category', cat.id)
              next.delete('collection')
              setParams(next, { replace: true })
            }}
          >
            {cat.name}
          </Chip>
        ))}
      </div>

      <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5">
        {DISCOVER_COLLECTIONS.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => setParam('collection', collection === col.id ? '' : col.id)}
            className={cx(
              'shrink-0 rounded-full border px-3.5 py-1.5 text-xs transition',
              collection === col.id
                ? 'border-clay bg-clay text-white'
                : 'border-espresso/10 bg-transparent text-mocha hover:border-clay/40 hover:text-espresso',
            )}
          >
            {col.name}
          </button>
        ))}
      </div>

      <div className="mb-5 flex items-center justify-between">
        <p className="text-xs tracking-[0.1em] text-mocha/70 uppercase">
          {styles.length} {styles.length === 1 ? 'style' : 'styles'}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setParams(new URLSearchParams())
            }}
            className="text-xs font-medium text-clay-dark hover:text-espresso"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {styles.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {styles.map((style) => (
            <HairstyleCard key={style.id} style={style} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No styles match yet"
          body="Try a shorter search, a different category, or clear the filters to see all styles."
        />
      )}
    </div>
  )
}
