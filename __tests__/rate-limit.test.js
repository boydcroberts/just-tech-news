const { createRateLimiter, resetRateLimitBuckets } = require('../utils/rate-limit');

const createResponse = () => ({});

beforeEach(() => {
  resetRateLimitBuckets();
});

test('rate limiter allows requests below the limit', () => {
  const limiter = createRateLimiter({
    keyPrefix: 'test',
    max: 2,
    windowMs: 1000
  });
  const req = { ip: '127.0.0.1', session: {} };
  const next = jest.fn();

  limiter(req, createResponse(), next);
  limiter(req, createResponse(), next);

  expect(next).toHaveBeenCalledTimes(2);
  expect(next).toHaveBeenNthCalledWith(1);
  expect(next).toHaveBeenNthCalledWith(2);
});

test('rate limiter rejects requests over the limit', () => {
  const limiter = createRateLimiter({
    keyPrefix: 'test',
    max: 1,
    windowMs: 1000,
    message: 'Slow down.'
  });
  const req = { ip: '127.0.0.1', session: {} };
  const next = jest.fn();

  limiter(req, createResponse(), next);
  limiter(req, createResponse(), next);

  expect(next.mock.calls[1][0].statusCode).toBe(429);
  expect(next.mock.calls[1][0].message).toBe('Slow down.');
});

test('rate limiter scopes authenticated users separately', () => {
  const limiter = createRateLimiter({
    keyPrefix: 'test',
    max: 1,
    windowMs: 1000
  });
  const next = jest.fn();

  limiter({ ip: '127.0.0.1', session: { user_id: 1 } }, createResponse(), next);
  limiter({ ip: '127.0.0.1', session: { user_id: 2 } }, createResponse(), next);

  expect(next).toHaveBeenCalledTimes(2);
  expect(next).toHaveBeenNthCalledWith(1);
  expect(next).toHaveBeenNthCalledWith(2);
});
