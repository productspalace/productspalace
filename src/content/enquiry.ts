/**
 * Copy and category options for the shared "Get in Touch" enquiry dialog
 * (src/components/enquiry/). Voice: docs/brand-voice.md (an invitation
 * to a conversation, never a sales push).
 */
import { ENQUIRY_CATEGORIES, type EnquiryContext, type EnquiryContextMeta } from '../lib/enquiry'
import { publishedProjects } from './projects'

export type EnquiryOption = { value: string; label: string }

export const subjectOptions: EnquiryOption[] = ENQUIRY_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}))

/** Resolves human-readable project and residence names when opened from a project page or card. */
export function resolveEnquiryContextMeta(context: EnquiryContext): EnquiryContextMeta | undefined {
  if (!context.project) return undefined
  const project = publishedProjects.find((p) => p.slug === context.project)
  if (!project) return undefined
  const residence = context.residence
    ? project.residences?.items.find((item) => item.id === context.residence)?.name
    : undefined
  return {
    projectName: project.name,
    ...(residence ? { residence } : {}),
  }
}

export const enquiryCopy = {
  kicker: 'Get in Touch',
  title: "Let's Start a Conversation",
  intro:
    "Whether you're interested in our developments, exploring an opportunity or simply want to learn more about Products Palace, we'd be glad to hear from you.",
  close: 'Close enquiry form',
  requiredNote: 'Required fields are marked with *',
  optional: 'optional',

  fields: {
    fullName: {
      label: 'Full Name',
      placeholder: 'Your full name',
      autoComplete: 'name',
    },
    email: {
      label: 'Email Address',
      placeholder: 'name@example.com',
      autoComplete: 'email',
    },
    phone: {
      label: 'Phone Number',
      placeholder: '+234 800 000 0000',
      autoComplete: 'tel',
      hint: 'Include your country code if outside Nigeria.',
    },
    subject: {
      label: 'Subject / Nature of Enquiry',
      placeholder: 'Select nature of enquiry',
    },
    message: {
      label: 'Message',
      placeholder: 'Share details of your enquiry, preferred timeline or any questions you have.',
    },
  },

  errorSummary: 'Please review the highlighted fields before submitting.',
  submit: 'Send Enquiry',
  sending: 'Sending your enquiry...',

  /** Shown when the enquiry could not be submitted. Never exposes internal errors. */
  failure: "We couldn't submit your enquiry at the moment. Please try again shortly.",

  /** Shown only after the backend confirms Resend accepted the email request. */
  sent: {
    title: 'Thank You for Getting in Touch',
    text: 'Your enquiry has been successfully submitted. The Products Palace team will be in touch with you.',
    close: 'Close',
  },

  privacy: 'We only use your details to respond to your enquiry.',
} as const
