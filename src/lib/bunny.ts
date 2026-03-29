// Bunny CDN / Stream helpers

const BUNNY_CDN_DOMAIN = "princesas-app.b-cdn.net";
const BUNNY_LIBRARY_ID = "627247";

export function isBunnyCdnUrl(url: string): boolean {
  return url.includes(BUNNY_CDN_DOMAIN);
}

export function isBunnyStreamId(value: string): boolean {
  // UUID format for Bunny Stream video IDs
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function getBunnyStreamEmbedUrl(videoId: string): string {
  return `https://iframe.mediadelivery.net/embed/${BUNNY_LIBRARY_ID}/${videoId}?autoplay=false&loop=false&muted=false&preload=true`;
}

export function getBunnyCdnImageUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `https://${BUNNY_CDN_DOMAIN}/${path}`;
}

export { BUNNY_CDN_DOMAIN, BUNNY_LIBRARY_ID };
