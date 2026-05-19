const { Comment, Post, Vote } = require('../models');

const publicProfileAttributes = ['id', 'username'];

const getProfileStats = async userId => {
  const [postCount, commentCount, receivedUpvotes] = await Promise.all([
    Post.count({ where: { user_id: userId } }),
    Comment.count({ where: { user_id: userId } }),
    Vote.count({
      include: [
        {
          model: Post,
          attributes: [],
          where: {
            user_id: userId
          }
        }
      ]
    })
  ]);

  return {
    postCount,
    commentCount,
    receivedUpvotes
  };
};

module.exports = {
  getProfileStats,
  publicProfileAttributes
};
