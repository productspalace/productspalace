import { createContext, useContext } from 'react'
import type { EnquiryContext } from '../lib/enquiry'

export type OpenEnquiryOptions = EnquiryContext & {
  /**
   * Where focus returns when the dialog closes. Defaults to the element that was
   * focused when it opened (pass the trigger: Safari doesn't focus clicked buttons).
   */
  returnFocus?: HTMLElement | null
}

export type OpenEnquiry = (options?: OpenEnquiryOptions) => void

/** Provided once, by EnquiryProvider in the app shell (src/App.tsx). */
export const EnquiryOpenContext = createContext<OpenEnquiry | null>(null)

/** Opens the shared "Get in Touch" dialog, optionally with a project (and residence type) selected. */
export function useEnquiry(): OpenEnquiry {
  const open = useContext(EnquiryOpenContext)
  if (!open) throw new Error('useEnquiry() must be used inside <EnquiryProvider>.')
  return open
}
