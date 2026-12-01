import { projectAnchors } from '../../content/project-page'
import type { Project } from '../../content/projects'
import { revealDelay } from '../../lib/reveal'
import { AssetImage } from '../ui/AssetImage'
import { ImageCaption } from '../ui/ImageLabel'
import { Highlight, SectionHeading } from '../ui/SectionHeading'

/** Sets `highlight` (a phrase inside `title`) in the accent colour. */
export function HighlightedTitle({ title, highlight }: { title: string; highlight?: string }) {
  const at = highlight ? title.indexOf(highlight) : -1
  if (!highlight || at < 0) return <>{title}</>
  return (
    <>
      {title.slice(0, at)}
      <Highlight>{highlight}</Highlight>
      {title.slice(at + highlight.length)}
    </>
  )
}

/**
 * "Welcome to …": the reference's introduction split (text left, 1.6 : 1 image right
 * from 1200 px; stacked below). The brochure button appears only once a brochure exists.
 */
export function ProjectStory({ project }: { project: Project }) {
  const { story, brochure } = project
  if (!story) return null
  return (
    <section id={projectAnchors.story} className="section bg-white">
      <div className="container-page grid gap-y-12 xl:grid-cols-[minmax(0,500fr)_minmax(0,700fr)] xl:items-center xl:gap-x-20">
        <div>
          <SectionHeading kicker={story.kicker} title={<HighlightedTitle title={story.title} highlight={story.highlight} />} />
          <div data-reveal="up" style={revealDelay(450)} className="mt-7 max-w-[32rem] space-y-5 leading-[1.75] text-fg-muted md:mt-9">
            {story.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          {brochure && (
            <div data-reveal="up" style={revealDelay(500)} className="mt-9">
              <a href={brochure.href} className="btn btn-ink" download>
                {brochure.label}
              </a>
            </div>
          )}
        </div>

        <figure data-reveal="mask" className="relative aspect-[16/10] overflow-hidden bg-stone-200">
          <AssetImage asset={story.image} sizes="(min-width: 1200px) 720px, 100vw" className="absolute inset-0 size-full object-cover" />
          {story.imageCaption && <ImageCaption>{story.imageCaption}</ImageCaption>}
        </figure>
      </div>
    </section>
  )
}
