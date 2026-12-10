import { aboutPhotoCredits } from '../../content/about'

/**
 * Collapsible archival colophon on surface-alt (stone-50) preserving Wikimedia
 * Commons location photography attributions and clarifying founder experience,
 * location context views, retouching and illustrative AI-staging.
 */
export function PhotoCredits() {
  return (
    <div className="border-t border-line bg-surface-alt">
      <div className="container-page py-7 md:py-9">
        <details className="text-small text-fg-muted">
          <summary className="cursor-pointer font-medium text-fg-muted transition-colors duration-200 hover:text-fg">
            {aboutPhotoCredits.summary}
          </summary>

          <div className="mt-4 max-w-[48rem] space-y-3">
            <ul className="list-disc space-y-1.5 pl-5">
              {aboutPhotoCredits.attributions.map((credit) => (
                <li key={credit.sourceUrl}>
                  <a
                    href={credit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link"
                  >
                    {credit.title}
                  </a>{' '}
                  · {credit.author} ·{' '}
                  <a
                    href={credit.licenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link"
                  >
                    {credit.licenceLabel}
                  </a>{' '}
                  · {credit.note}
                </li>
              ))}
            </ul>

            <p className="text-small text-fg-muted">{aboutPhotoCredits.disclaimer}</p>
          </div>
        </details>
      </div>
    </div>
  )
}
