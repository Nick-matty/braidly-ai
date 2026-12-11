import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, HAIRSTYLES, HAIRSTYLE_MAP } from '@shared/hairstyles.ts'
import { BRAID_COLORS } from '@shared/options.ts'
import { useApp } from '../lib/store.tsx'
import { getRecent } from '../lib/local.ts'
import { api } from '../lib/api.ts'
import { HairstyleCard, HairstyleRow } from '../components/HairstyleCard.tsx'
import { BraidSwatch } from '../components/ColorBraid.tsx'
import { ArrowRightIcon, ScanIcon, SparkleIcon } from '../components/Icons.tsx'
import { SectionHeading, cx } from '../components/ui.tsx'
import type { SavedItem } from '../lib/types.ts'

const TRENDING = ['medium-knotless', 'bohemian-knotless', 'fulani', 'butterfly-braids', 'goddess-braids', 'boho-french-curl']
const POPULAR_COLORS = ['1B', '27', '350', '99J', '613', '30', 'T1B/27', '530']

export function Home() {
  const { signedIn, me } = useApp()
  const [recent, setRecent] = useState<string[]>([])
  const [saved, setSaved] = useState<SavedItem[]>([])

  useEffect(() => {
    setRecent(getRecent())
  }, [])

  useEffect(() => {
    if (!signedIn) {
      setSaved([])
      return
    }
    api.saved().then((data) => setSaved(data.saved)).catch(() => setSaved([]))
  }, [signedIn])

  const trending = TRENDING.map((id) => HAIRSTYLE_MAP[id]).filter(Boolean)
  const recentStyles = recent.map((id) => HAIRSTYLE_MAP[id]).filter(Boolean).slice(0, 4)
  const name = me?.profile?.display_name

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2rem] bg-sand">
        <div className="grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14">
            <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-cream/80 px-3 py-1.5 text-[11px] font-medium tracking-[0.14em] text-clay-dark uppercase">
              <SparkleIcon className="h-3.5 w-3.5" /> Personal braid studio
            </span>
            <h1 className="max-w-lg font-display text-[38px] leading-[1.05] text-espresso sm:text-5xl">
              Braids that feel like <em className="text-clay-dark">you</em>.
            </h1>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-mocha">
              {name ? `Welcome back, ${name}. ` : ''}Scan a selfie to estimate your face shape. Then explore braid
              lengths, colours and finishes chosen for you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/scan"
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-cream transition hover:bg-mocha"
              >
                <ScanIcon className="h-4.5 w-4.5" /> Scan my face
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-cream/60 px-5 py-3.5 text-sm font-medium text-espresso transition hover:bg-cream"
              >
                Explore braids <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-mocha/80">
              <span>{HAIRSTYLES.length} braid styles</span>
              <span>·</span>
              <span>30 braid colours</span>
              <span>·</span>
              <span>Results in under a minute</span>
            </div>
          </div>
          <div className="relative min-h-[280px] md:min-h-[460px]">
            <img
              src="/images/hero.jpg"
              alt="Woman wearing long bohemian braids in a warm studio"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/30 via-transparent to-transparent md:bg-gradient-to-r md:from-sand md:via-transparent" />
            <div className="absolute bottom-4 left-4 rounded-2xl bg-cream/90 px-4 py-3 backdrop-blur md:bottom-6 md:left-6">
              <p className="text-[10px] tracking-[0.16em] text-clay-dark uppercase">Estimated face shape</p>
              <p className="mt-1 font-display text-lg text-espresso">Oval · soft jaw</p>
              <p className="mt-0.5 text-[11px] text-mocha">A starting point, not a rule</p>
            </div>
          </div>
        </div>
      </section>

      {/* Find my perfect braids */}
      <section>
        <SectionHeading
          eyebrow="Find my perfect braids"
          title="Three ways to start"
          action={
            <Link to="/explore" className="hidden text-sm font-medium text-clay-dark hover:text-espresso sm:block">
              All styles
            </Link>
          }
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            to="/scan"
            className="group rounded-3xl border border-espresso/10 bg-white/60 p-5 transition hover:-translate-y-0.5 hover:border-clay/40 hover:bg-white"
          >
            <span className="mb-6 grid h-11 w-11 place-items-center rounded-full bg-espresso text-cream">
              <ScanIcon className="h-5 w-5" />
            </span>
            <h3 className="text-lg text-espresso">By face shape</h3>
            <p className="mt-1 text-sm leading-relaxed text-mocha">
              A photo estimate, plus a manual choice if you already know your shape.
            </p>
          </Link>
          <Link
            to="/colour"
            className="group rounded-3xl border border-espresso/10 bg-white/60 p-5 transition hover:-translate-y-0.5 hover:border-clay/40 hover:bg-white"
          >
            <BraidSwatch codes={['1B', '27', '350']} className="mb-5 h-11 w-11 rounded-full" />
            <h3 className="text-lg text-espresso">By colour</h3>
            <p className="mt-1 text-sm leading-relaxed text-mocha">
              Mix natural shades with honey, ginger or burgundy in the colour studio.
            </p>
          </Link>
          <Link
            to="/explore?collection=wedding"
            className="group rounded-3xl border border-espresso/10 bg-white/60 p-5 transition hover:-translate-y-0.5 hover:border-clay/40 hover:bg-white"
          >
            <span className="mb-6 grid h-11 w-11 place-items-center rounded-full bg-rose text-espresso">
              <SparkleIcon className="h-5 w-5" />
            </span>
            <h3 className="text-lg text-espresso">By occasion</h3>
            <p className="mt-1 text-sm leading-relaxed text-mocha">
              Weddings, work, festivals and everyday looks, ready to show your braider.
            </p>
          </Link>
        </div>
      </section>

      {/* Trending */}
      <section>
        <SectionHeading
          eyebrow="Trending now"
          title="Loved this season"
          action={
            <Link to="/explore" className="text-sm font-medium text-clay-dark hover:text-espresso">
              See all
            </Link>
          }
        />
        <HairstyleRow styles={trending} />
      </section>

      {/* Colours */}
      <section className="rounded-[2rem] bg-espresso px-6 py-8 text-cream sm:px-9">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1.5 text-[11px] tracking-[0.18em] text-rose uppercase">Popular braid colours</p>
            <h2 className="text-2xl sm:text-[28px]">Shades clients ask for</h2>
          </div>
          <Link
            to="/colour"
            className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-4 py-2 text-xs font-medium text-cream transition hover:bg-cream/10"
          >
            Open colour studio <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
          {POPULAR_COLORS.map((code) => {
            const color = BRAID_COLORS.find((c) => c.code === code)
            if (!color) return null
            return (
              <Link key={code} to={`/colour?colors=${code}`} className="group text-center">
                <span
                  className="block aspect-square w-full rounded-2xl border border-cream/15 transition group-hover:scale-[1.03]"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="mt-2 block text-xs font-medium text-cream">{color.code}</span>
                <span className="block text-[10px] leading-tight text-cream/55">{color.name}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Categories */}
      <section>
        <SectionHeading eyebrow="Catalogue" title="Browse all braid styles" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/explore?category=${cat.id}`}
              className="group relative overflow-hidden rounded-3xl bg-sand"
            >
              <div className="aspect-[4/5] w-full overflow-hidden sm:aspect-[5/4]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/10 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="text-lg leading-tight text-cream">{cat.name}</h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-cream/70">{cat.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent + saved */}
      <section className="grid gap-8 md:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Pick up where you left off" title="Recently viewed" />
          {recentStyles.length ? (
            <div className="grid grid-cols-2 gap-3">
              {recentStyles.map((style) => (
                <Link key={style.id} to={`/style/${style.id}`} className="group">
                  <div className="aspect-square overflow-hidden rounded-2xl bg-sand">
                    <img
                      src={style.image}
                      alt={style.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 text-sm font-medium text-espresso">{style.name}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-espresso/15 bg-white/40 px-5 py-8 text-sm text-mocha">
              Styles you open will appear here.
            </div>
          )}
        </div>
        <div>
          <SectionHeading
            eyebrow="Your inspiration"
            title="Saved hairstyles"
            action={
              <Link to="/saved" className="text-sm font-medium text-clay-dark hover:text-espresso">
                View
              </Link>
            }
          />
          {saved.length ? (
            <div className="grid grid-cols-2 gap-3">
              {saved.slice(0, 4).map((item) => (
                <HairstyleCard key={item.hairstyle_id} style={item.hairstyle} aspect="square" />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-espresso/15 bg-white/40 px-5 py-8 text-sm leading-relaxed text-mocha">
              {signedIn
                ? 'Tap the heart on any style to build your collection.'
                : 'Sign in to save the braids you love and keep your photos private.'}
              <Link to={signedIn ? '/explore' : '/signin'} className={cx('mt-3 block font-medium text-clay-dark')}>
                {signedIn ? 'Explore styles' : 'Sign in or create an account'}
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
