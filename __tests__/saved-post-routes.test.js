const mockFindByPk = jest.fn();
const mockFindOrCreate = jest.fn();
const mockDestroy = jest.fn();

jest.mock('../models', () => ({
  Post: {
    findByPk: mockFindByPk
  },
  SavedPost: {
    findOrCreate: mockFindOrCreate,
    destroy: mockDestroy
  }
}));

const savedPostRoutes = require('../controllers/api/saved-post-routes');

const createResponse = () => ({
  body: undefined,
  statusCode: 200,
  ended: false,
  json(payload) {
    this.body = payload;
    return this;
  },
  status(code) {
    this.statusCode = code;
    return this;
  },
  end() {
    this.ended = true;
    return this;
  }
});

const getRouteStack = path => {
  const layer = savedPostRoutes.stack.find(routeLayer => routeLayer.route?.path === path);
  return layer.route.stack.map(stackLayer => stackLayer.handle);
};

const runRoute = async (path, req, res) => {
  const next = jest.fn();

  for (const handler of getRouteStack(path)) {
    await handler(req, res, next);

    if (next.mock.calls[0]?.[0]) {
      break;
    }

    if (!next.mock.calls.length && (res.body || res.ended || res.statusCode >= 400)) {
      break;
    }

    next.mockClear();
  }

  return next;
};

beforeEach(() => {
  jest.clearAllMocks();
});

test('save post requires an authenticated session', async () => {
  const response = createResponse();
  const next = await runRoute('/', { body: { post_id: 1 }, session: {}, originalUrl: '/api/saved-posts' }, response);

  expect(response.statusCode).toBe(401);
  expect(response.body).toEqual({ message: 'You must be logged in to access this resource.' });
  expect(next).not.toHaveBeenCalled();
  expect(mockFindOrCreate).not.toHaveBeenCalled();
});

test('save post returns 201 for a first save', async () => {
  mockFindByPk.mockResolvedValueOnce({ id: 7 });
  mockFindOrCreate.mockResolvedValueOnce([{ user_id: 3, post_id: 7 }, true]);
  const response = createResponse();

  await runRoute('/', { body: { post_id: 7 }, session: { user_id: 3 }, originalUrl: '/api/saved-posts' }, response);

  expect(mockFindOrCreate).toHaveBeenCalledWith({
    where: {
      user_id: 3,
      post_id: 7
    }
  });
  expect(response.statusCode).toBe(201);
  expect(response.body).toEqual({ message: 'Post saved.', post_id: 7 });
});

test('duplicate save returns a safe conflict error', async () => {
  mockFindByPk.mockResolvedValueOnce({ id: 7 });
  mockFindOrCreate.mockResolvedValueOnce([{ user_id: 3, post_id: 7 }, false]);
  const response = createResponse();
  const next = await runRoute(
    '/',
    { body: { post_id: 7 }, session: { user_id: 3 }, originalUrl: '/api/saved-posts' },
    response
  );

  expect(next.mock.calls[0][0].statusCode).toBe(409);
  expect(next.mock.calls[0][0].message).toBe('This post is already in your saved list.');
});

test('unsave is scoped to the current user', async () => {
  mockDestroy.mockResolvedValueOnce(1);
  const response = createResponse();

  await runRoute(
    '/:post_id',
    { params: { post_id: 12 }, session: { user_id: 4 }, originalUrl: '/api/saved-posts/12' },
    response
  );

  expect(mockDestroy).toHaveBeenCalledWith({
    where: {
      user_id: 4,
      post_id: 12
    }
  });
  expect(response.body).toEqual({ message: 'Post removed from saved list.', post_id: 12 });
});
