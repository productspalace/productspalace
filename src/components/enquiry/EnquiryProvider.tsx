import { useCallback, useRef, useState, type ReactNode } from 'react'
import { EnquiryOpenContext, type OpenEnquiry } from '../../hooks/useEnquiry'
import { currentPage, currentProjectSlug } from '../../lib/page'
import { GetInTouchModal, type EnquiryRequest } from './GetInTouchModal'

/** True while the page loader still covers the page: the dialog never opens over it. */
const loaderShowing = () => {
  const loader = document.getElementById('app-loader')
  return !!loader && loader.getAttribute('aria-hidden') !== 'true'
}

/**
 * Owns the single enquiry dialog for the page and hands `useEnquiry()` its opener.
 * Mounted once in the app shell (src/App.tsx). On a project page every enquiry starts
 * with that project selected, whichever button opened it.
 */
export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<EnquiryRequest>({ open: false, context: {}, id: 0 })
  const returnFocus = useRef<HTMLElement | null>(null)

  const open = useCallback<OpenEnquiry>(({ returnFocus: target, ...context } = {}) => {
    if (loaderShowing()) return
    const active = document.activeElement
    returnFocus.current = target ?? (active instanceof HTMLElement && active !== document.body ? active : null)
    const project = context.project ?? (currentPage === 'project' ? currentProjectSlug : undefined)
    setRequest((r) => (r.open ? r : { open: true, context: { ...context, project }, id: r.id + 1 }))
  }, [])

  const onClosed = useCallback(() => {
    setRequest((r) => ({ ...r, open: false }))
    const el = returnFocus.current
    returnFocus.current = null
    // The trigger may have gone (closed menu, condensed header slid away): then the browser keeps its own choice.
    if (el?.isConnected && !el.closest('[inert]')) el.focus({ preventScroll: true })
  }, [])

  return (
    <EnquiryOpenContext value={open}>
      {children}
      <GetInTouchModal request={request} onClosed={onClosed} />
    </EnquiryOpenContext>
  )
}
