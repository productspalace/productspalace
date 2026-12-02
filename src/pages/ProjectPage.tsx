import { ProjectArchitecture } from '../components/project/ProjectArchitecture'
import { ProjectClosing } from '../components/project/ProjectClosing'
import { ProjectGallery } from '../components/project/ProjectGallery'
import { ProjectHero } from '../components/project/ProjectHero'
import { ProjectLifestyle } from '../components/project/ProjectLifestyle'
import { ProjectMore } from '../components/project/ProjectMore'
import { ProjectResidences } from '../components/project/ProjectResidences'
import { ProjectStory } from '../components/project/ProjectStory'
import { ProjectSummary } from '../components/project/ProjectSummary'
import { projectLabels } from '../content/project-page'
import { getProject } from '../content/projects'
import { currentProjectSlug } from '../lib/page'

/**
 * One template for every development (/projects/<slug>/). The slug comes from the HTML
 * entry (`data-project`); every section renders from the project's data and is
 * skipped when its data is missing. Order follows the reference project page
 * (docs/projects-reference-audit.md §1.3), adapted to the brand story:
 * hero (aspiration) → welcome (connection) → summary (facts) → residences
 * (imagination) → design (understanding) → life here (belonging) → gallery
 * (picture it) → closing (action) → other projects (when there are any).
 */
export function ProjectPage() {
  const project = getProject(currentProjectSlug)

  if (!project) {
    return (
      <section className="container-page section pt-40 text-center">
        <h1 className="type-h2">This project isn’t published yet.</h1>
        <a href={projectLabels.allProjects.href} className="link-arrow mt-8">
          {projectLabels.allProjects.label}
        </a>
      </section>
    )
  }

  return (
    <>
      <ProjectHero project={project} />
      <ProjectStory project={project} />
      <ProjectSummary project={project} />
      <ProjectResidences project={project} />
      <ProjectArchitecture project={project} />
      <ProjectLifestyle project={project} />
      <ProjectGallery project={project} />
      <ProjectClosing project={project} />
      <ProjectMore project={project} />
    </>
  )
}
