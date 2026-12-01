export const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='600' height='600' fill='%23181818'/%3E%3Crect x='24' y='24' width='552' height='552' fill='none' stroke='%23262626' stroke-width='2'/%3E%3Ctext x='50%25' y='50%25' fill='%23A09FA8' font-family='sans-serif' font-size='20' font-weight='600' letter-spacing='3' text-anchor='middle' dominant-baseline='middle'%3EPROTOKEYLABS%3C/text%3E%3C/svg%3E";

/**
 * Applies Cloudinary automatic format, quality, and width transformations to res.cloudinary.com URLs.
 * Non-Cloudinary URLs are returned unchanged.
 */
export function cloudinaryImageUrl(url?: string | null, width?: number): string {
  if (!url) return FALLBACK_IMAGE;
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }

  const transforms = ['f_auto', 'q_auto'];
  if (width && width > 0) {
    transforms.push(`w_${width}`, 'c_limit');
  }

  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const prefix = url.slice(0, idx + marker.length);
  const rest = url.slice(idx + marker.length);
  // Avoid duplicating f_auto/q_auto if already transformed
  if (rest.startsWith('f_auto')) {
    return url;
  }

  return `${prefix}${transforms.join(',')}/${rest}`;
}

export function cloudinarySrcSet(url?: string | null, widths: number[] = [400, 800, 1200]): string | undefined {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return undefined;
  }
  return widths.map((w) => `${cloudinaryImageUrl(url, w)} ${w}w`).join(', ');
}
