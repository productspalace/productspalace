import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { getInTouch } from '../../content/site'
import { useEnquiry } from '../../hooks/useEnquiry'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onClick' | 'children'> & {
  /** Project slug to preselect (defaults to the current project page's). */
  project?: string
  /** Residence type id to preselect, e.g. from a residence card. */
  residence?: string
  /**
   * Runs before the dialog opens, e.g. closing the mobile menu. Focus then returns to
   * whatever that left focused (the burger) instead of this button.
   */
  onBeforeOpen?: () => void
  /** Defaults to "Get in Touch". */
  children?: ReactNode
}

/** Every "Get in Touch" control: a button that opens the shared enquiry dialog on this page. */
export function GetInTouchButton({ project, residence, onBeforeOpen, children, ...rest }: Props) {
  const openEnquiry = useEnquiry()
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      {...rest}
      onClick={(e) => {
        const trigger = e.currentTarget
        onBeforeOpen?.()
        openEnquiry({ project, residence, returnFocus: onBeforeOpen ? undefined : trigger })
      }}
    >
      {children ?? getInTouch.label}
    </button>
  )
}
