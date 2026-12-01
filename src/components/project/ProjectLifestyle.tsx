import { projectAnchors, projectLabels } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { revealDelay } from '../../lib/reveal'
import { AssetImage } from '../ui/AssetImage'
import { ImageCaption } from '../ui/ImageLabel'
import { SectionHeading } from '../ui/SectionHeading'

/**
 * Life at the development: each planned amenity paired with the life it is meant to
 * make possible (replaces the reference's icon grid). A dark band for contrast after
 * two light sections; the image stays in view beside the list from 1024 px. No
 * amenity shows an image unless it genuinely depicts that amenity.
 */
export function ProjectLifestyle({ project }: { project: Project }) {
  const life = project.lifestyle
  if (!life || life.amenities.length === 0) return null
  const planned = project.status === 'planned'
  return (
    <section id={projectAnchors.life} className="theme-dark section">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <SectionHeading kicker={life.kicker} title={life.title} />
          <p data-reveal="up" style={revealDelay(450)} className="mt-6 leading-[1.75] text-fg-muted md:mt-8">
            {life.intro}
          </p>
        </div>

        <div className={`mt-12 grid gap-12 md:mt-16 ${life.image ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20' : ''}`}>
          {life.image && (
            <div>
              <figure data-reveal="mask" className="relative aspect-[4/3] overflow-hidden rounded-card bg-espresso-800 lg:sticky lg:top-28 lg:aspect-[4/5]">
                <AssetImage asset={life.image} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0 size-full object-cover" />
                {life.imageCaption && <ImageCaption>{life.imageCaption}</ImageCaption>}
              </figure>
            </div>
          )}

          <ul className="border-t border-line">
            {life.amenities.map((a, i) => (
              <li key={a.id} data-reveal="up" style={revealDelay(100)} className="border-b border-line py-8 md:py-10">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.75rem] font-semibold tracking-[0.16em] text-accent-ink uppercase">
                  <span aria-hidden="true" className="font-display text-base tracking-normal">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {a.name}
                  {planned && (
                    <span className="rounded-full border border-line-strong px-3 py-1 text-[0.625rem] tracking-[0.14em] text-fg-muted">
                      {projectLabels.planned}
                    </span>
                  )}
                </p>
                <h3 className="mt-4 font-display text-[1.875rem] leading-[1.15] font-light tracking-[-0.015em] md:text-[2.375rem]">{a.headline}</h3>
                <p className="mt-4 max-w-[36rem] leading-[1.8] text-fg-muted">{a.text}</p>
                {a.image && (
                  <div className="media mt-6 aspect-[16/9]">
                    <AssetImage asset={a.image} sizes="(min-width: 1024px) 50vw, 100vw" />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
