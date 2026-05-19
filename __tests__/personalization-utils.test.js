const mockPostCount = jest.fn();
const mockCommentCount = jest.fn();
const mockVoteCount = jest.fn();

jest.mock('../models', () => ({
  Post: {
    count: mockPostCount
  },
  Comment: {
    count: mockCommentCount
  },
  Vote: {
    count: mockVoteCount
  }
}));

const { buildDashboardTabs, normalizeDashboardTab } = require('../utils/dashboard-tabs');
const { getProfileStats, publicProfileAttributes } = require('../utils/profile');

beforeEach(() => {
  jest.clearAllMocks();
});

test('dashboard tab selection defaults safely', () => {
  expect(normalizeDashboardTab('saved')).toBe('saved');
  expect(normalizeDashboardTab('bad-tab')).toBe('posts');
  expect(buildDashboardTabs('comments').find(tab => tab.key === 'comments').active).toBe(true);
});

test('profile stats calculate posts, comments, and received upvotes', async () => {
  mockPostCount.mockResolvedValueOnce(4);
  mockCommentCount.mockResolvedValueOnce(9);
  mockVoteCount.mockResolvedValueOnce(12);

  await expect(getProfileStats(5)).resolves.toEqual({
    postCount: 4,
    commentCount: 9,
    receivedUpvotes: 12
  });
  expect(mockPostCount).toHaveBeenCalledWith({ where: { user_id: 5 } });
  expect(mockCommentCount).toHaveBeenCalledWith({ where: { user_id: 5 } });
  expect(mockVoteCount.mock.calls[0][0].include[0].where).toEqual({ user_id: 5 });
});

test('public profile attributes do not expose email', () => {
  expect(publicProfileAttributes).toEqual(['id', 'username']);
  expect(publicProfileAttributes).not.toContain('email');
});
