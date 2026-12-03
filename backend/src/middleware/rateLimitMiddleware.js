/**
 * Rate Limiting Middleware
 * In-memory sliding-window rate limiter for Express.
 * Implements standard RFC 6585 headers (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, Retry-After).
 */

export function createRateLimiter({
  windowMs = 15 * 60 * 1000, // Default: 15 minutes
  max = 100,                  // Max requests per window
  message = 'Too many requests, please try again later.',
  statusCode = 429,
  keyGenerator = (req) => req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown-ip'
} = {}) {
  const hits = new Map();

  // Periodic cleanup of stale IP windows every 60 seconds
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of hits.entries()) {
      if (now > record.resetTime) {
        hits.delete(key);
      }
    }
  }, 60 * 1000);

  // Unref interval to not block process exit
  if (cleanupInterval.unref) {
    cleanupInterval.unref();
  }

  return function rateLimitMiddleware(req, res, next) {
    const key = keyGenerator(req);
    const now = Date.now();

    let record = hits.get(key);

    if (!record || now > record.resetTime) {
      record = {
        count: 1,
        resetTime: now + windowMs
      };
      hits.set(key, record);
    } else {
      record.count += 1;
    }

    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

    res.setHeader('RateLimit-Limit', max);
    res.setHeader('RateLimit-Remaining', remaining);
    res.setHeader('RateLimit-Reset', resetSeconds);

    if (record.count > max) {
      res.setHeader('Retry-After', resetSeconds);
      return res.status(statusCode).json({
        success: false,
        error: 'Too Many Requests',
        message,
        retryAfterSeconds: resetSeconds
      });
    }

    next();
  };
}

/**
 * Global Rate Limiter:
 * 100 requests per 15 minutes per IP across all general API endpoints.
 */
export const globalApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'API rate limit exceeded. Maximum 100 requests per 15-minute window.'
});

/**
 * Strict Login Route Limiter:
 * Requirement: Max 5 attempts per 15 min on login route.
 */
export const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,                   // Strict max 5 attempts
  message: 'Too many login attempts from this IP. Account access throttled for 15 minutes to prevent brute-force attacks.',
  statusCode: 429
});
