import { useRef, useState, type KeyboardEvent } from 'react'
import { projectAnchors, projectLabels } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { revealDelay } from '../../lib/reveal'
import { GetInTouchButton } from '../enquiry/GetInTouchButton'
import { AssetImage } from '../ui/AssetImage'
import { Icon } from '../ui/Icon'
import { ImageCaption } from '../ui/ImageLabel'
import { SectionHeading } from '../ui/SectionHeading'

const labels = projectLabels.residences

/**
 * The residences: one tab per planned home size (WAI-ARIA tabs: arrow keys, Home and
 * End move between them). Not in the reference, which only lists bedroom counts; the
 * stage reuses the homepage showcase proportions (56 / 44 image + panel).
 *
 * Images are scenes that suit each story. Unless a residence's image is confirmed to
 * show that type (`imageIsOfResidence`), the caption says it is illustrative.
 */
export function ProjectResidences({ project }: { project: Project }) {
  const residences = project.residences
  const [active, setActive] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  if (!residences || residences.items.length === 0) return null

  const { items } = residences
  const current = items[active]
  const idFor = (i: number) => `residence-${items[i].id}`

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = items.length - 1
    const next = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const i = (next + items.length) % items.length
    setActive(i)
    tabRefs.current[i]?.focus()
  }

  return (
    <section id={projectAnchors.residences} className="section bg-white">
      <div className="container-page">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <SectionHeading kicker={residences.kicker} title={residences.title} />
          <p data-reveal="up" style={revealDelay(450)} className="max-w-[30rem] leading-[1.7] text-fg-muted lg:mb-1.5">
            {residences.intro}
          </p>
        </div>

        <div
          className="flex flex-col shadow-[0_20px_70px_rgb(0_0_0/0.07)] md:grid md:min-h-[38rem] md:grid-cols-[52fr_48fr] lg:grid-cols-[56fr_44fr]"
          data-reveal="up"
          style={revealDelay(300)}
        >
          <figure className="relative h-[21rem] overflow-hidden bg-ink-800 sm:h-[26rem] md:h-auto">
            {items.map((r, i) =>
              r.image ? (
                <AssetImage
                  key={r.id}
                  asset={r.image}
                  decorative={i !== active}
                  sizes="(min-width: 1024px) 56vw, (min-width: 768px) 52vw, 100vw"
                  className={`absolute inset-0 size-full object-cover ${
                    i === active
                      ? 'scale-[1.04] opacity-100 [transition:opacity_.6s_ease,scale_5s_ease]'
                      : 'scale-100 opacity-0 [transition:opacity_.6s_ease,scale_0s_.6s]'
                  }`}
                />
              ) : null,
            )}
            {current.image && !current.imageIsOfResidence && residences.imageNote && <ImageCaption>{residences.imageNote}</ImageCaption>}
          </figure>

          <div className="flex min-w-0 flex-col bg-white px-6 py-7 md:p-8 lg:px-[clamp(1.75rem,4vw,3.75rem)] lg:py-10">
            <div role="tablist" aria-label={labels.tabsLabel} className="grid grid-cols-3 border-b border-line">
              {items.map((r, i) => {
                const selected = i === active
                return (
                  <button
                    key={r.id}
                    ref={(el) => {
                      tabRefs.current[i] = el
                    }}
                    type="button"
                    role="tab"
                    id={`${idFor(i)}-tab`}
                    aria-selected={selected}
                    aria-controls={idFor(i)}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={onKeyDown}
                    className="group relative cursor-pointer pt-1 pb-4 text-left"
                  >
                    <span
                      className={`block font-display text-[2.5rem] leading-none font-light transition-colors duration-300 md:text-5xl ${
                        selected ? 'text-accent-ink' : 'text-stone-300 group-hover:text-stone-500'
                      }`}
                      aria-hidden="true"
                    >
                      {r.bedrooms}
                    </span>
                    <span
                      className={`mt-2 block text-[0.6875rem] font-semibold tracking-[0.12em] uppercase transition-colors duration-300 md:text-xs ${selected ? 'text-fg' : 'text-fg-subtle group-hover:text-fg'}`}
                    >
                      {r.shortName}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-px h-[3px] origin-left bg-accent transition-transform duration-500 ease-luxe ${selected ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                  </button>
                )
              })}
            </div>

            {items.map((r, i) => (
              <div
                key={r.id}
                id={idFor(i)}
                role="tabpanel"
                aria-labelledby={`${idFor(i)}-tab`}
                hidden={i !== active}
                tabIndex={0}
                className="flex flex-1 flex-col justify-between pt-8 outline-none focus-visible:ring-2 focus-visible:ring-accent md:pt-10"
              >
                <div className="animate-text-enter">
                  <p className="mb-5 flex items-center gap-3 text-[0.8125rem] font-bold tracking-[0.08em] text-accent-ink uppercase">
                    <span aria-hidden="true" className="h-px w-6 bg-accent" />
                    {r.season}
                  </p>
                  <h3 className="font-display text-[2.25rem] leading-[1.12] font-normal tracking-[-0.02em] text-fg lg:text-[clamp(2.25rem,3.2vw,3.25rem)]">
                    {r.headline}
                  </h3>
                  <span aria-hidden="true" className="mt-6 mb-6 block h-[3px] w-[3.25rem] bg-accent" />
                  <p className="leading-[1.9] text-fg-muted">{r.text}</p>
                </div>

                <div>
                  <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6">
                    <div>
                      <dt className="mb-2 text-xs font-semibold tracking-[0.1em] text-fg-subtle uppercase">{labels.home}</dt>
                      <dd className="font-semibold text-fg">{r.name}</dd>
                    </div>
                    {r.gives && (
                      <div>
                        <dt className="mb-2 text-xs font-semibold tracking-[0.1em] text-fg-subtle uppercase">{labels.gives}</dt>
                        <dd className="font-semibold text-fg">{r.gives}</dd>
                      </div>
                    )}
                  </dl>
                  <p className="mt-5 mb-6 flex items-center gap-2.5 text-sm text-fg-muted">
                    <Icon name="diamond" size={14} aria-hidden="true" className="text-accent" />
                    {labels.withEvery}
                  </p>
                  <GetInTouchButton
                    project={project.slug}
                    residence={r.id}
                    aria-label={`${project.enquiry.label}: ${r.name}`}
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 bg-accent px-5 py-4 text-left text-[0.8125rem] font-bold tracking-[0.09em] text-accent-fg uppercase transition-[background-color,translate] duration-300 hover:-translate-y-[3px] hover:bg-brass-400"
                  >
                    {project.enquiry.label}
                    <Icon name="arrow-right" size={23} className="transition-transform duration-300 group-hover:translate-x-[5px]" />
                  </GetInTouchButton>
                </div>
              </div>
            ))}
          </div>
        </div>

        {residences.note && (
          <p className="mt-6 text-sm text-fg-muted" data-reveal="up" style={revealDelay(300)}>
            {residences.note}
          </p>
        )}
      </div>
    </section>
  )
}
