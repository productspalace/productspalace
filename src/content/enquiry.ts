/**
 * Copy and options for the shared "Get in Touch" enquiry dialog
 * (src/components/enquiry/). Layout reference: the Palton Morgan Holdings pop-up,
 * see docs/enquiry-and-logo-refinement.md. Voice: docs/brand-voice.md (an invitation
 * to a conversation, never a sales push).
 *
 * Projects and residence types come from src/content/projects/, so only published,
 * confirmed options are ever offered.
 */
import { publishedProjects } from './projects'
import { getInTouch } from './site'

/** Value of the project selector for an enquiry that is not about one project. */
export const GENERAL_ENQUIRY = 'general'

export type EnquiryOption = { value: string; label: string }

/** Serenova (and any future published project), then a general enquiry. */
export const projectOptions: EnquiryOption[] = [
  ...publishedProjects.map((p) => ({ value: p.slug, label: p.name })),
  { value: GENERAL_ENQUIRY, label: 'General enquiry' },
]

/** Residence value for a visitor who hasn't decided. */
export const NOT_SURE = 'not-sure'

/** Residence types of a project, from its confirmed data. Empty when it has none. */
export function residenceOptions(projectSlug: string): EnquiryOption[] {
  const items = publishedProjects.find((p) => p.slug === projectSlug)?.residences?.items ?? []
  if (items.length === 0) return []
  return [...items.map((r) => ({ value: r.id, label: r.name })), { value: NOT_SURE, label: 'Not sure yet' }]
}

export const enquiryCopy = {
  kicker: 'Your next chapter',
  title: getInTouch.label,
  intro: 'Tell us a little about the life you’re building. We’d love to help you discover a place for it.',
  close: 'Close',

  fields: {
    firstName: { label: 'First name', autoComplete: 'given-name' },
    lastName: { label: 'Last name', autoComplete: 'family-name' },
    email: { label: 'Email address', autoComplete: 'email' },
    phone: { label: 'Phone number', autoComplete: 'tel', hint: 'Include your country code if you’re outside Nigeria.' },
    project: { label: 'Project of interest', placeholder: 'Please choose' },
    residence: { label: 'Preferred residence', placeholder: 'Please choose' },
    message: { label: 'Message', placeholder: 'Anything you’d like us to know' },
  },
  optional: 'optional',

  errors: {
    firstName: 'Please tell us your first name.',
    lastName: 'Please tell us your last name.',
    emailMissing: 'Please enter your email address.',
    emailInvalid: 'Please enter a valid email address, like name@example.com.',
    phoneMissing: 'Please enter your phone number.',
    phoneInvalid: 'Please enter a valid phone number: 7 to 15 digits, starting with + for an international number.',
    project: 'Please choose a project, or a general enquiry.',
    summary: 'Please check the highlighted details.',
  },

  submit: 'Send Enquiry',
  sending: 'Sending…',

  /** Shown when the message could not be delivered. Never a false success. */
  failed: {
    'not-configured':
      'We’re sorry, our enquiry service isn’t connected yet, so your message hasn’t been sent. Please try again a little later.',
    network: 'We couldn’t reach our enquiry service, so your message hasn’t been sent. Please check your connection and try again.',
    server: 'Something went wrong on our side and your message hasn’t been sent. Please try again in a moment.',
  },

  /** Shown only after the enquiry service has confirmed receipt. */
  sent: {
    title: 'Thank you',
    text: (firstName: string) =>
      `${firstName ? `${firstName}, your` : 'Your'} message is with us. We’ll be in touch soon to continue the conversation.`,
    close: 'Close',
  },

  // PENDING: link the privacy policy here once it is published, and confirm this wording with the business.
  privacy: 'We’ll only use your details to respond to your enquiry.',
}
