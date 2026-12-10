import media from '@/data/generated/media.json';
import type { ImageKey, VideoKey } from '@/types/content';
import { withBase } from './base-path';

export type ImageAsset = (typeof media.images)[ImageKey];

export const getImage = (key: ImageKey): ImageAsset => media.images[key];
export const getVideo = (key: VideoKey) => {
  const video = media.videos[key];
  return { ...video, src: withBase(video.src), poster: withBase(video.poster) };
};

export const srcSet = (key: ImageKey, format: 'avif' | 'webp') => {
  const img = getImage(key);
  return img.widths
    .map((w) => `${withBase(img.src)}-${w}.${format} ${Math.min(w, img.width)}w`)
    .join(', ');
};

export const fallbackSrc = (key: ImageKey) => withBase(`${getImage(key).src}-1600.webp`);
