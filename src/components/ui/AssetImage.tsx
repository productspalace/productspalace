import type { CSSProperties, ImgHTMLAttributes } from 'react'
import type { ImageAsset } from '../../content/assets'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt' | 'width' | 'height'> & {
  asset: ImageAsset
  /** Decorative usage: hides the image from assistive tech. */
  decorative?: boolean
}

type FocalStyle = CSSProperties & {
  '--img-pos-mobile'?: string
  '--img-pos-desktop'?: string
}

/**
 * Renders an entry from the asset registry. Intrinsic width/height reserve space,
 * object-position comes from the registry so crops survive asset swaps. Assets with
 * responsive candidates (`srcSet`) need a `sizes` hint describing the rendered width.
 */
export function AssetImage({ asset, decorative, loading = 'lazy', className, style, sizes, ...rest }: Props) {
  const hasResponsiveFocal = Boolean(asset.mobilePosition)
  const mergedStyle: FocalStyle | undefined = hasResponsiveFocal
    ? {
        '--img-pos-mobile': asset.mobilePosition,
        '--img-pos-desktop': asset.position ?? asset.mobilePosition,
        ...style,
      }
    : asset.position
      ? { objectPosition: asset.position, ...style }
      : style
  const mergedClass = hasResponsiveFocal ? `${className ? `${className} ` : ''}img-focal` : className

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
      className={mergedClass}
      style={mergedStyle}
      {...rest}
    />
  )
}
