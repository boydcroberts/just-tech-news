const { SavedPost } = require('../models');

const savedPostData = [
  { user_id: 1, post_id: 2 },
  { user_id: 1, post_id: 5 },
  { user_id: 1, post_id: 8 },
  { user_id: 2, post_id: 1 },
  { user_id: 2, post_id: 6 },
  { user_id: 3, post_id: 4 },
  { user_id: 3, post_id: 10 },
  { user_id: 4, post_id: 3 },
  { user_id: 5, post_id: 14 },
  { user_id: 6, post_id: 18 }
];

const seedSavedPosts = () => SavedPost.bulkCreate(savedPostData);

module.exports = seedSavedPosts;
