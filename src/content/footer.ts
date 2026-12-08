/**
 * Footer content, shared by every page. The layout follows the Sujimoto Group footer
 * (see docs/footer-reference-audit.md); every word, link and detail is Products Palace's.
 *
 * Contact details and social profiles live in ./site.ts. Anything not yet confirmed
 * (a `null` contact detail, a '#' profile URL) is left out of the rendered footer.
 */
import { brand } from './brand'
import { featuredProject } from './projects'
import { anchors, contact, followLabel, getInTouch, homeSection, projectRoute, routes, socials, type Link } from './site'

/** A placeholder URL is never rendered as a link in the footer. */
const isConfirmed = (href: string) => href !== '' && href !== '#'

export const footer = {
  /** Pre-footer contact band above the dark footer columns (`#contact`). */
  band: {
    contact: {
      kicker: 'Contact',
      title: 'Reach Products Palace',
      intro: 'Questions about Serenova, upcoming residences or a private conversation — we are always glad to hear from you.',
      labels: {
        location: 'Location',
        email: 'Email',
        phone: 'Telephone',
        enquiries: 'Enquiries',
        follow: followLabel,
      },
      enquiriesFallback: {
        value: 'Direct private enquiry',
        action: 'Send a message',
      },
      addresses: contact.addresses,
      email: contact.email,
      phone: contact.phone,
      socials: socials.filter((s) => isConfirmed(s.href)),
    },
    /** Companion enquiry panel; its button opens the shared enquiry dialog (src/components/enquiry/). */
    register: {
      kicker: 'Private enquiry',
      title: 'Let’s talk about home',
      text: 'Tell us a little about the life you’re building. We’ll share Serenova’s details and future releases as they are confirmed.',
      button: getInTouch.label,
      note: 'Only what matters, and only when there is something worth saying.',
    },
  },

  /** Under the logo. Official tagline, verbatim (the design uppercases it). */
  tagline: brand.tagline,

  links: {
    title: 'Useful links',
    items: [
      { label: 'Home', href: routes.home },
      { label: 'About us', href: routes.about },
      { label: 'Our projects', href: routes.projects },
      { label: featuredProject.name, href: projectRoute(featuredProject.slug) },
      { label: 'Our promise', href: homeSection(anchors.promise) },
      // PENDING: add 'Privacy policy' once the page exists.
    ] satisfies Link[],
  },

  office: {
    title: 'Office',
    addresses: contact.addresses,
    email: contact.email,
    phone: contact.phone,
  },

  /** Takes the place of the reference's careers column. */
  invitation: {
    title: 'Your next chapter',
    text: 'You’ve worked hard for this life. Picture a home that gives you room to live it.',
    cta: { label: 'Who we build for', href: homeSection(anchors.people) } satisfies Link,
  },

  copyright: `Copyright © ${brand.name} ${new Date().getFullYear()}`,
}
