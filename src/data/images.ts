/** All photos are free-licence Unsplash images, linked rather than copied. */
export const unsplash = (id: string, w = 1200, h?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w}${h ? `&h=${h}` : ''}`;

/** Ask Unsplash for a smaller file; any other host is returned untouched. */
export const resized = (url: string, w: number) => {
  if (!url.startsWith('https://images.unsplash.com/')) return url;
  const u = new URL(url);
  u.searchParams.set('w', String(w));
  return u.toString();
};
