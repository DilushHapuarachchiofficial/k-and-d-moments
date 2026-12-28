const buckets = new Map();

/**
 * Best-effort sliding-window rate limiter per IP for serverless endpoints.
 * For high-scale multi-region production, back this with Upstash Redis or Vercel WAF.
 */
export function checkRateLimit(key, { limit = 10, windowMs = 15 * 60 * 1000 } = {}) {
  const now = Date.now();
  const entry = buckets.get(key) || [];
  const recent = entry.filter((ts) => now - ts < windowMs);

  if (recent.length >= limit) {
    buckets.set(key, recent);
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  buckets.set(key, recent);
  return { allowed: true, remaining: limit - recent.length };
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}
