import type { ImageMetadata } from 'astro';

import setevNaNjivi from '@/assets/photos/setev-na-njivi.jpg';
import { sectionForPath } from '@/data/nav';

// Every photo under src/assets/photos/ (the knjiznica/ folder is where new ones go).
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/photos/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
});
const LIBRARY = Object.keys(files)
  .sort()
  .map((path) => files[path].default);

const hashOf = (seed: string | number) =>
  [...String(seed)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

/**
 * A library photo for content without its own (news, farms). The same seed always gets
 * the same photo, so a post keeps its picture between builds.
 */
export const libraryPhotoFor = (seed: string | number): ImageMetadata =>
  LIBRARY[Math.abs(hashOf(seed)) % LIBRARY.length];

const SECTION_PHOTOS: Record<string, ImageMetadata> = {
  drustvo: setevNaNjivi,
};

/**
 * The page-header photo of the section a path sits in: every tab of a section shows the same
 * one, so switching tabs doesn't swap it. `undefined` means the buckwheat field.
 */
export const headerPhotoFor = (path: string): ImageMetadata | undefined =>
  SECTION_PHOTOS[sectionForPath(path)?.key ?? ''];
