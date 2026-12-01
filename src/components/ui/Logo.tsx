import { brandAssets, type BrandImage } from '../../content/assets'
import { brand } from '../../content/brand'

/**
 * Official Products Palace logo (artwork: src/content/assets.ts → brandAssets).
 * Every usage goes through this file. Size it with a height class (`h-11`); the
 * width follows the artwork's own aspect ratio. Never recolour or filter it.
 */

/** `dark`: the black lock-up, for light surfaces. `light`: for dark surfaces. */
type Tone = 'light' | 'dark'

function BrandImg({ asset, alt, className }: { asset: BrandImage; alt: string; className: string }) {
  return (
    <img
      src={asset.src}
      width={asset.width}
      height={asset.height}
      alt={alt}
      decoding="async"
      draggable={false}
      className={`block w-auto max-w-none select-none ${className}`}
    />
  )
}

/** The gold arch symbol alone. Decorative by default; pass `alt` where it stands for the brand. */
export function LogoMark({ className = '', alt = '' }: { className?: string; alt?: string }) {
  return <BrandImg asset={brandAssets.mark} alt={alt} className={className} />
}

/**
 * The lock-up. Its wordmark is black, so on dark surfaces (`tone="light"`) the
 * symbol is shown instead until an approved reversed lock-up is supplied
 * (`brandAssets.logoReversed`).
 */
export function Logo({ tone = 'dark', className = '' }: { tone?: Tone; className?: string }) {
  if (tone === 'light') {
    const reversed = brandAssets.logoReversed
    return reversed ? (
      <BrandImg asset={reversed} alt={brand.name} className={className} />
    ) : (
      <LogoMark alt={brand.name} className={className} />
    )
  }
  return <BrandImg asset={brandAssets.logo} alt={brand.name} className={className} />
}
