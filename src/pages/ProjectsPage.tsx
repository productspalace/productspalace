import { ProjectPortfolio } from '../components/projects/ProjectPortfolio'
import { ProjectsClosing } from '../components/projects/ProjectsClosing'
import { ProjectsHero } from '../components/projects/ProjectsHero'
import { ProjectsPhilosophy } from '../components/projects/ProjectsPhilosophy'

/**
 * Projects listing (/projects/). Order follows the reference listing (banner →
 * grid), with an introduction and a closing invitation the brand story needs:
 * hero (aspiration) → how we plan (belief) → the developments (discovery) →
 * closing (action). See docs/serenova-content.md.
 */
export function ProjectsPage() {
  return (
    <>
      <ProjectsHero />
      <ProjectsPhilosophy />
      <ProjectPortfolio />
      <ProjectsClosing />
    </>
  )
}
