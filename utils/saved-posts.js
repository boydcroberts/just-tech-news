const { SavedPost } = require('../models');

const getSavedPostIds = async (userId, postIds = []) => {
  if (!userId || !postIds.length) {
    return new Set();
  }

  const savedPosts = await SavedPost.findAll({
    where: {
      user_id: userId,
      post_id: postIds
    },
    attributes: ['post_id']
  });

  return new Set(savedPosts.map(savedPost => savedPost.post_id));
};

const markSavedPosts = async (posts, userId) => {
  const plainPosts = posts.map(post => (typeof post.get === 'function' ? post.get({ plain: true }) : post));
  const savedPostIds = await getSavedPostIds(
    userId,
    plainPosts.map(post => post.id)
  );

  return plainPosts.map(post => ({
    ...post,
    is_saved: savedPostIds.has(post.id)
  }));
};

module.exports = {
  getSavedPostIds,
  markSavedPosts
};
