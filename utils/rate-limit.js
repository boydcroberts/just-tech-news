const { httpError } = require('./http');

const buckets = new Map();

const getClientKey = req => {
  const identity = req.session?.user_id ? `user:${req.session.user_id}` : `ip:${req.ip || 'unknown'}`;
  return identity;
};

const pruneExpiredBuckets = now => {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
};

const createRateLimiter = ({
  keyPrefix,
  max,
  windowMs,
  message = 'Too many requests. Please wait and try again.'
}) => (req, _res, next) => {
  const now = Date.now();
  const bucketKey = `${keyPrefix}:${getClientKey(req)}`;
  const bucket = buckets.get(bucketKey);

  pruneExpiredBuckets(now);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(bucketKey, {
      count: 1,
      resetAt: now + windowMs
    });
    next();
    return;
  }

  bucket.count += 1;

  if (bucket.count > max) {
    next(httpError(429, message));
    return;
  }

  next();
};

const resetRateLimitBuckets = () => {
  buckets.clear();
};

const authRateLimit = createRateLimiter({
  keyPrefix: 'auth',
  max: 10,
  windowMs: 15 * 60 * 1000,
  message: 'Too many authentication attempts. Please wait and try again.'
});

const writeRateLimit = createRateLimiter({
  keyPrefix: 'write',
  max: 60,
  windowMs: 15 * 60 * 1000,
  message: 'Too many write actions. Please wait and try again.'
});

module.exports = {
  authRateLimit,
  createRateLimiter,
  resetRateLimitBuckets,
  writeRateLimit
};
