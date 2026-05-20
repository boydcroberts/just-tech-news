const router = require('express').Router();
const { Post, SavedPost } = require('../../models');
const withAuth = require('../../utils/auth');
const { asyncHandler, httpError } = require('../../utils/http');
const { writeRateLimit } = require('../../utils/rate-limit');
const { requirePositiveInteger } = require('../../utils/validation');

router.post(
  '/',
  withAuth,
  writeRateLimit,
  asyncHandler(async (req, res) => {
    const postId = requirePositiveInteger(req.body.post_id, 'A valid post id is required.');
    const post = await Post.findByPk(postId);

    if (!post) {
      throw httpError(404, 'No post found with this id.');
    }

    const [, created] = await SavedPost.findOrCreate({
      where: {
        user_id: req.session.user_id,
        post_id: postId
      }
    });

    if (!created) {
      throw httpError(409, 'This post is already in your saved list.');
    }

    res.status(201).json({ message: 'Post saved.', post_id: postId });
  })
);

router.delete(
  '/:post_id',
  withAuth,
  writeRateLimit,
  asyncHandler(async (req, res) => {
    const postId = requirePositiveInteger(req.params.post_id, 'A valid post id is required.');
    const deletedCount = await SavedPost.destroy({
      where: {
        user_id: req.session.user_id,
        post_id: postId
      }
    });

    if (!deletedCount) {
      throw httpError(404, 'No saved post found for your account with this id.');
    }

    res.json({ message: 'Post removed from saved list.', post_id: postId });
  })
);

module.exports = router;
