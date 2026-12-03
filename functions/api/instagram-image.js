/*
  GET /api/instagram-image?u=<Instagram image URL>
  Serves Instagram post images from this site so browsers don't block them, and caches them for a day.
  Only Instagram/Facebook image servers are allowed.
*/
const ALLOWED = /(^|\.)(cdninstagram\.com|fbcdn\.net)$/i;

export async function onRequestGet({ request, waitUntil }) {
  let target;
  try { target = new URL(new URL(request.url).searchParams.get("u")); } catch { return new Response("Bad image URL", { status: 400 }); }
  if (target.protocol !== "https:" || !ALLOWED.test(target.hostname)) return new Response("Not allowed", { status: 403 });

  const cache = caches.default;
  const cacheKey = new Request(request.url);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const upstream = await fetch(target.toString());
  const type = upstream.headers.get("content-type") || "";
  if (!upstream.ok || !type.startsWith("image/")) return new Response("Image unavailable", { status: 502 });

  const res = new Response(upstream.body, { headers: { "content-type": type, "cache-control": "public, max-age=86400" } });
  waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
