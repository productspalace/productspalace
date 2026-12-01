import type { ImgHTMLAttributes } from 'react'
import type { ImageAsset } from '../../content/assets'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt' | 'width' | 'height'> & {
  asset: ImageAsset
  /** Decorative usage: hides the image from assistive tech. */
  decorative?: boolean
}

/**
 * Renders an entry from the asset registry. Intrinsic width/height reserve space,
 * object-position comes from the registry so crops survive asset swaps. Assets with
 * responsive candidates (`srcSet`) need a `sizes` hint describing the rendered width.
 */
export function AssetImage({ asset, decorative, loading = 'lazy', style, sizes, ...rest }: Props) {
  return (
    <img
      src={asset.src}
      srcSet={asset.srcSet}
      sizes={asset.srcSet ? (sizes ?? '100vw') : undefined}
      alt={decorative ? '' : asset.alt}
      width={asset.width}
      height={asset.height}
      loading={loading}
      decoding="async"
      style={asset.position ? { objectPosition: asset.position, ...style } : style}
      {...rest}
    />
  )
}
