import { fallbackSrc, getImage, srcSet } from '@/lib/media';
import { cn } from '@/lib/utils';
import type { ImageKey } from '@/types/content';

type PictureProps = {
  image: ImageKey;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
};

/**
 * Imagen optimizada (AVIF → WebP). Mientras carga muestra un mosaico de
 * píxeles con sus colores reales y, al llegar, se revela por bloques
 * (`PixelImageReveal`), el mismo lenguaje del preloader.
 * Las imágenes prioritarias (LCP) no se ocultan nunca.
 * Las imágenes se generan en build con `pnpm assets:fetch`.
 */
export function Picture({
  image,
  alt,
  sizes = '100vw',
  className,
  imgClassName,
  priority = false,
}: PictureProps) {
  const meta = getImage(image);
  return (
    <picture
      className={cn('picture relative block overflow-hidden', className)}
      style={{ backgroundColor: meta.color, ['--blur' as string]: `url(${meta.blur})` }}
    >
      <source type="image/avif" srcSet={srcSet(image, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(image, 'webp')} sizes={sizes} />
      <img
        src={fallbackSrc(image)}
        alt={alt}
        width={meta.width}
        height={meta.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        // data-loaded lo añade el script de arranque al cargar (fundido sin JS de React)
        suppressHydrationWarning
        className={cn(
          'relative h-full w-full object-cover',
          !priority && 'picture__img',
          imgClassName,
        )}
      />
    </picture>
  );
}
