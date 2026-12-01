/**
 * Blurred dark chip with a pulsing brass dot, laid over imagery (reference: the
 * showcase's image label). Position it with `className` (e.g. `absolute top-4 left-4`).
 */
export function ImageLabel({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span
      className={`z-10 flex items-center gap-3 bg-[rgb(15_15_15/0.72)] px-4 py-3 text-[0.6875rem] font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md md:text-xs ${className}`}
    >
      <span aria-hidden="true" className="size-[7px] flex-none animate-gold-pulse rounded-full bg-accent" />
      {children}
    </span>
  )
}

/**
 * Small caption on renders, e.g. "Design visualisation". Bottom-left over a gradient.
 * A `figcaption` inside a `figure`; pass `as="span"` anywhere else (e.g. inside a link).
 */
export function ImageCaption({ children, className = '', as: Tag = 'figcaption' }: { children: string; className?: string; as?: 'figcaption' | 'span' }) {
  return (
    <Tag
      className={`absolute inset-x-0 bottom-0 z-10 block bg-[linear-gradient(to_top,rgb(15_13_10/0.62),transparent)] px-4 pt-10 pb-4 text-[0.75rem] font-medium tracking-[0.04em] text-white/90 md:px-6 md:pb-5 ${className}`}
    >
      {children}
    </Tag>
  )
}
