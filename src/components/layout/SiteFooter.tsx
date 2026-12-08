import { footer } from '../../content/footer'
import { anchors, routes } from '../../content/site'
import { brand } from '../../content/brand'
import { GetInTouchButton } from '../enquiry/GetInTouchButton'
import { Icon } from '../ui/Icon'
import { Logo } from '../ui/Logo'

/*
 * Layout reference: the Sujimoto Group footer (docs/footer-reference-audit.md).
 * A two-panel contact band (contact details | private enquiry) sits above a dark
 * block of four columns and a copyright bar. Below 1024 px everything stacks.
 */

const bandPanel = 'flex flex-col justify-between px-gutter py-12 sm:py-16 lg:px-14 lg:py-20 xl:px-20 xl:py-24'
const bandKicker = 'inline-flex items-center gap-3 font-sans text-[0.6875rem] font-semibold tracking-[0.26em] text-brass-400 uppercase'
const bandTitle = 'mt-4 font-display text-[clamp(1.875rem,1.45rem+1.5vw,2.625rem)] leading-[1.1] font-light tracking-[-0.02em] text-white'
const detailRow = 'flex items-start gap-4 border-t border-white/10 py-4 first:border-t-0 first:pt-0 last:pb-0'
const detailIcon = 'mt-0.5 grid size-10 flex-none place-items-center border border-white/15 bg-white/[0.03] text-brass-400'
const detailLabel = 'font-sans text-[0.6875rem] font-semibold tracking-[0.2em] text-white/60 uppercase'
const detailValue = 'mt-1 text-[0.9375rem] leading-6 font-medium text-white/95'
const detailLink = `${detailValue} inline-block transition-colors duration-300 hover:text-brass-400`
/* Column titles and body: 14 px / 20 px. */
const label = 'font-sans text-sm leading-5 font-medium tracking-[1px] text-white/95 uppercase'
const columnTitle = `mb-7 ${label}`
const columnText = 'text-sm leading-5 text-white/95'
const columnLink = 'text-sm leading-5 text-white/80 transition-colors duration-300 hover:text-accent'

/** Left panel of the pre-footer contact band: confirmed contact details and channels. */
function ContactPanel() {
  const { contact } = footer.band
  const hasDirectChannel = Boolean(contact.email || contact.phone)

  return (
    <div className={`bg-ink-900 lg:border-r lg:border-white/10 ${bandPanel}`}>
      <div className="mx-auto w-full max-w-[31rem]">
        <p className={bandKicker}>
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          {contact.kicker}
        </p>
        <h2 id="footer-contact-title" className={bandTitle}>
          {contact.title}
        </h2>
        <span aria-hidden="true" className="mt-6 block h-[2px] w-12 bg-accent" />
        <p className="mt-5 max-w-[28rem] text-sm leading-[1.8] text-white/75">{contact.intro}</p>

        <address className="mt-8 border-t border-white/10 pt-5 not-italic">
          {contact.addresses.length > 0 && (
            <div className={detailRow}>
              <span className={detailIcon} aria-hidden="true">
                <Icon name="pin" size={17} />
              </span>
              <div>
                <p className={detailLabel}>{contact.labels.location}</p>
                {contact.addresses.map((address) => (
                  <p key={address} className={detailValue}>
                    {address}
                  </p>
                ))}
              </div>
            </div>
          )}

          {contact.email && (
            <div className={detailRow}>
              <span className={detailIcon} aria-hidden="true">
                <Icon name="mail" size={17} />
              </span>
              <div>
                <p className={detailLabel}>{contact.labels.email}</p>
                <a href={`mailto:${contact.email}`} className={detailLink}>
                  {contact.email}
                </a>
              </div>
            </div>
          )}

          {contact.phone && (
            <div className={detailRow}>
              <span className={detailIcon} aria-hidden="true">
                <Icon name="phone" size={17} />
              </span>
              <div>
                <p className={detailLabel}>{contact.labels.phone}</p>
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className={detailLink}>
                  {contact.phone}
                </a>
              </div>
            </div>
          )}

          {!hasDirectChannel && (
            <div className={detailRow}>
              <span className={detailIcon} aria-hidden="true">
                <Icon name="mail" size={17} />
              </span>
              <div>
                <p className={detailLabel}>{contact.labels.enquiries}</p>
                <p className={detailValue}>{contact.enquiriesFallback.value}</p>
                <GetInTouchButton className="link-arrow mt-3 border-accent/80 pb-2 text-xs text-brass-400 transition-colors duration-300 hover:text-white">
                  {contact.enquiriesFallback.action}
                  <Icon name="arrow-right" size={16} />
                </GetInTouchButton>
              </div>
            </div>
          )}
        </address>

        {contact.socials.length > 0 && (
          <div className="mt-7 border-t border-white/10 pt-6">
            <p className={detailLabel}>{contact.labels.follow}</p>
            <ul className="mt-3 flex flex-wrap gap-2 [--icon-cutout:var(--color-ink-900)]">
              {contact.socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-10 place-items-center border border-white/15 text-white/90 transition-colors duration-300 hover:border-accent hover:text-brass-400"
                  >
                    <Icon name={s.id} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Right panel of the pre-footer contact band ("Let’s talk about home"). Its button
 * opens the shared enquiry dialog, so the site has one enquiry form, not two.
 */
function TalkPanel() {
  const { register } = footer.band

  return (
    <div className={`bg-ink-800 ${bandPanel}`}>
      <div className="mx-auto flex h-full w-full max-w-[31rem] flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-4">
            <p className={bandKicker}>
              <span aria-hidden="true" className="h-px w-6 bg-accent" />
              {register.kicker}
            </p>
            <Icon name="sparkle" size={24} strokeWidth={1.2} className="animate-spin-slow text-accent/80" />
          </div>
          <h2 id="register-title" className={bandTitle}>
            {register.title}
          </h2>
          <span aria-hidden="true" className="mt-6 block h-[2px] w-12 bg-accent" />
          <p className="mt-5 max-w-[28rem] text-sm leading-[1.8] text-white/75">{register.text}</p>
        </div>

        <div className="mt-9 border-t border-white/10 pt-7">
          <GetInTouchButton className="btn-pill min-h-[2.875rem] px-8 [--pill-color:var(--color-accent)] [--pill-hover-fg:var(--color-ink-950)]">
            {register.button}
          </GetInTouchButton>
          <p className="mt-4 max-w-[26rem] text-xs leading-5 text-white/60">{register.note}</p>
        </div>
      </div>
    </div>
  )
}

export function SiteFooter() {
  const { links, office, invitation } = footer

  return (
    <footer className="text-white">
      <section id={anchors.contact} aria-labelledby="footer-contact-title" className="grid border-b border-white/10 lg:grid-cols-2">
        <ContactPanel />
        <TalkPanel />
      </section>

      <div className="bg-ink-950">
        <div className="container-page py-[2.625rem] lg:py-[4.375rem]">
          <div className="grid gap-7 lg:min-h-[9.375rem] lg:grid-cols-[minmax(max-content,19fr)_minmax(max-content,10fr)_minmax(max-content,23fr)_minmax(0,48fr)] lg:gap-x-6">
            <div>
              <a href={routes.home} aria-label={`${brand.name} home`} className="inline-block lg:mt-11">
                <Logo tone="light" size="footer" />
              </a>
              <p className={`mt-6 lg:mt-11 ${label}`}>{footer.tagline}</p>
            </div>

            {/* Stacked layout: a hairline separates the brand from the link groups. */}
            <nav
              aria-labelledby="footer-links-title"
              className="max-lg:mt-2 max-lg:border-t max-lg:border-white/50 max-lg:pt-7 max-lg:pb-3.5"
            >
              <h2 id="footer-links-title" className={columnTitle}>
                {links.title}
              </h2>
              <ul className="grid gap-3.5 text-sm leading-5">
                {links.items.map((l) => (
                  <li key={l.label}>
                    <a className={columnLink} href={l.href}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="max-lg:pb-3.5">
              <h2 className={columnTitle}>{office.title}</h2>
              <address className="grid gap-3.5 text-sm leading-5 not-italic">
                {office.addresses.map((a) => (
                  <p key={a} className={`flex gap-2 ${columnText}`}>
                    <Icon name="pin" size={15} className="mt-[0.15rem] flex-none" />
                    {a}
                  </p>
                ))}
                {office.phone && (
                  <a href={`tel:${office.phone.replace(/[^\d+]/g, '')}`} className={`flex gap-2 ${columnLink}`}>
                    <Icon name="phone" size={15} className="mt-[0.15rem] flex-none" />
                    {office.phone}
                  </a>
                )}
                {office.email && (
                  <a href={`mailto:${office.email}`} className={`flex gap-2 ${columnLink}`}>
                    <Icon name="mail" size={15} className="mt-[0.15rem] flex-none" />
                    {office.email}
                  </a>
                )}
              </address>
            </div>

            <div>
              <h2 className={columnTitle}>{invitation.title}</h2>
              <p className={columnText}>{invitation.text}</p>
              <a href={invitation.cta.href} className="btn-pill mt-3.5">
                {invitation.cta.label}
              </a>
            </div>
          </div>

          <div className="mt-[4.375rem] border-t border-white/50 pt-7">
            <p className="text-sm leading-5 text-white/90">{footer.copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
