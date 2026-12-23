// Cloudflare Worker: serves the static site and answers MCP at /mcp (stateless Streamable HTTP).
import { handle } from '../packages/mcp/src/core.js';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version',
};
const json = (body, status = 200) => Response.json(body, { status, headers: cors });
const MAX_BODY = 64 * 1024;

// A token bucket per IP, kept in this isolate's memory: enough to stop one client looping, with nothing to configure.
const BURST = 60;
const PER_SECOND = 2;
const buckets = new Map();
function allowed(ip, now = Date.now()) {
  const b = buckets.get(ip) ?? { tokens: BURST, at: now };
  b.tokens = Math.min(BURST, b.tokens + ((now - b.at) / 1000) * PER_SECOND);
  b.at = now;
  if (buckets.size > 10_000) buckets.clear();
  buckets.set(ip, b);
  if (b.tokens < 1) return false;
  b.tokens -= 1;
  return true;
}

// Next.js inlines its hydration data and React writes style attributes, hence 'unsafe-inline'.
// Cloudflare Web Analytics, and Google Fonts for the theme builder, are the only other origins.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');
const SECURITY = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy': CSP,
};
function secured(response) {
  const copy = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY)) copy.headers.set(name, value);
  return copy;
}

export default {
  async fetch(request, env) {
    const response = secured(await respond(request, env));
    // Build files have a hash in their name, so a browser never needs to ask for them again.
    if (response.ok && new URL(request.url).pathname.startsWith('/_next/static/')) response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return response;
  },
};

// Addresses people guess, and where they lead.
const MOVED = { '/docs': '/docs/installation/', '/security.txt': '/.well-known/security.txt' };

async function respond(request, env) {
  const url = new URL(request.url);
  const moved = MOVED[url.pathname.replace(/\/$/, '')];
  if (moved) return Response.redirect(new URL(moved, url), 301);
  if (url.pathname.replace(/\/$/, '') !== '/mcp') return env.ASSETS.fetch(request);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return new Response('MCP endpoint: send POST', { status: 405, headers: { ...cors, Allow: 'POST, OPTIONS' } });

  const refuse = (status, message) => json({ jsonrpc: '2.0', id: null, error: { code: -32600, message } }, status);
  if (!allowed(request.headers.get('CF-Connecting-IP') ?? 'local')) return refuse(429, 'Too many requests. Wait a moment.');
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return refuse(413, 'Request too large');
  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BODY) return refuse(413, 'Request too large');
  const text = new TextDecoder().decode(body);
  let msg;
  try { msg = JSON.parse(text); } catch { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400); }

  const load = async (path) => {
    const res = await env.ASSETS.fetch(new URL(`/api/${path}`, url));
    if (!res.ok) throw new Error(`Could not load ${path}`);
    return res.json();
  };
  const res = await handle(msg, load);
  return res ? json(res) : new Response(null, { status: 202, headers: cors });
}
