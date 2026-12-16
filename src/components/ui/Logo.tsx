import { brandAssets, type BrandImage } from '../../content/assets'
import { brand } from '../../content/brand'

/**
 * Official Products Palace logo (artwork: src/content/assets.ts → brandAssets).
 * Every usage goes through this file. The artwork is trimmed to its visible edges,
 * so these sizes are the logo's real, visible size. Never recolour or filter it.
 *
 * Brand placements use a named `size` (below), so the proportions are set in one
 * place. Reference: Palton Morgan Holdings (docs/enquiry-and-logo-refinement.md),
 * whose visible logo is ≈172 × 26 px in a 74 px header and ≈134 × 20 px on mobile.
 */

/** `dark`: the black lock-up, for light surfaces. `light`: for dark surfaces. */
type Tone = 'light' | 'dark'

/**
 * Lock-ups are sized by width (the height follows the 495 × 115 artwork); the mark,
 * shown on dark surfaces until a reversed lock-up exists, by height (433 × 350).
 */
const logoSizes = {
  /** Desktop headers (≥1200 px): lock-up 136 × 32 px in the 64 px condensed bar; mark 40 px in the 104 px transparent bar. */
  header: { lockup: 'w-[8.5rem]', mark: 'h-10' },
  /** Fixed bar and mobile menu below 1200 px: lock-up 110 × 26 px (124 × 29 px from 768 px). */
  compact: { lockup: 'w-[6.875rem] md:w-[7.75rem]', mark: 'h-9' },
  /** Footer brand column: mark 48 px. */
  footer: { lockup: 'w-[9.5rem]', mark: 'h-12' },
  /** Modal header (Get in Touch dialog): balanced lock-up on white card. */
  modal: { lockup: 'w-[8.25rem] sm:w-[9.5rem]', mark: 'h-9' },
} as const

export type LogoSize = keyof typeof logoSizes

function BrandImg({ asset, alt, className }: { asset: BrandImage; alt: string; className: string }) {
  return (
    <img
      src={asset.src}
      width={asset.width}
      height={asset.height}
      alt={alt}
      decoding="async"
      draggable={false}
      className={`block max-w-none select-none ${className}`}
    />
  )
}

/**
 * The gold arch symbol alone. Decorative by default; pass `alt` where it stands for the brand.
 * Size it with a height class (`h-9`); the width follows the artwork.
 */
export function LogoMark({ className = '', alt = '' }: { className?: string; alt?: string }) {
  return <BrandImg asset={brandAssets.mark} alt={alt} className={`w-auto ${className}`} />
}

/**
 * The lock-up. Its wordmark is black, so on dark surfaces (`tone="light"`) the
 * symbol is shown instead until an approved reversed lock-up is supplied
 * (`brandAssets.logoReversed`).
 */
export function Logo({ tone = 'dark', size, className = '' }: { tone?: Tone; size: LogoSize; className?: string }) {
  const { lockup, mark } = logoSizes[size]
  if (tone === 'light') {
    const reversed = brandAssets.logoReversed
    return reversed ? (
      <BrandImg asset={reversed} alt={brand.name} className={`h-auto ${lockup} ${className}`} />
    ) : (
      <LogoMark alt={brand.name} className={`${mark} ${className}`} />
    )
  }
  return <BrandImg asset={brandAssets.logo} alt={brand.name} className={`h-auto ${lockup} ${className}`} />
}
