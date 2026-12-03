/*
  Live Instagram feed: GET /api/instagram?count=8
  Runs on Cloudflare (Pages Functions), so the Instagram access token never reaches the browser.

  Cloudflare settings (Workers & Pages > this project > Settings):
    - IG_TOKEN  (Variables and Secrets, type "Secret"): the access token from the Meta App Dashboard.
    - IG_KV     (Bindings > KV namespace): lets this function save the renewed token.
                Tokens last 60 days; with IG_KV set, the token renews itself every week.
                Without it, paste a fresh token into IG_TOKEN before 60 days are up.
  To start over with a new token, just replace IG_TOKEN; the saved one is ignored automatically.
*/
const CACHE_SECONDS = 60 * 60;          // fetch from Instagram at most once an hour
const RENEW_AFTER_MS = 7 * 24 * 3600e3; // renew the token weekly
const API = "https://graph.instagram.com";

export async function onRequestGet({ request, env, waitUntil }) {
  const count = Math.min(Math.max(parseInt(new URL(request.url).searchParams.get("count"), 10) || 8, 1), 24);
  const cache = caches.default;
  const cacheKey = new Request(new URL(`/api/instagram?count=${count}`, request.url).toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  if (!env.IG_TOKEN) return json({ posts: [], error: "IG_TOKEN is not set in Cloudflare" }, 503);

  try {
    const { token, renewedAt, seed } = await currentToken(env);
    const posts = await fetchPosts(token, count);
    const res = json({ posts }, 200, CACHE_SECONDS);
    waitUntil(cache.put(cacheKey, res.clone()));
    if (env.IG_KV && Date.now() - renewedAt > RENEW_AFTER_MS) waitUntil(renew(env, token, seed));
    return res;
  } catch (e) {
    return json({ posts: [], error: String(e.message || e) }, 502);
  }
}

// The token saved in KV wins, unless IG_TOKEN has been replaced since it was saved.
async function currentToken(env) {
  const seed = env.IG_TOKEN.slice(-12);
  const saved = env.IG_KV ? await env.IG_KV.get("token", "json") : null;
  if (saved && saved.seed === seed && saved.token) return { token: saved.token, renewedAt: saved.renewed_at || 0, seed };
  return { token: env.IG_TOKEN, renewedAt: 0, seed };
}

async function renew(env, token, seed) {
  const r = await fetch(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
  const d = await r.json().catch(() => ({}));
  // Instagram refuses tokens younger than 24 hours; we simply try again on a later visit.
  if (r.ok && d.access_token) await env.IG_KV.put("token", JSON.stringify({ token: d.access_token, renewed_at: Date.now(), seed }));
}

async function fetchPosts(token, count) {
  const base = "id,media_type,media_url,thumbnail_url,permalink,timestamp";
  let d = await igGet(`${API}/me/media?fields=${base},caption&limit=${count}&access_token=${encodeURIComponent(token)}`);
  if (d.error) d = await igGet(`${API}/me/media?fields=${base}&limit=${count}&access_token=${encodeURIComponent(token)}`); // in case captions aren't allowed
  if (d.error) throw new Error(d.error.message || "Instagram error");
  return (d.data || [])
    .map((m) => ({
      url: m.permalink,
      image: m.media_type === "VIDEO" ? m.thumbnail_url || m.media_url : m.media_url,
      type: m.media_type,
      caption: (m.caption || "").slice(0, 300),
      date: m.timestamp,
    }))
    .filter((p) => p.url && p.image)
    .slice(0, count);
}

async function igGet(url) {
  const r = await fetch(url);
  return r.json().catch(() => ({ error: { message: `Instagram returned ${r.status}` } }));
}

function json(body, status = 200, maxAge = 0) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": maxAge ? `public, max-age=${maxAge}` : "no-store" },
  });
}
