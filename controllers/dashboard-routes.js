const router = require('express').Router();
const { Comment, Post, SavedPost, Tag } = require('../models');
const withAuth = require('../utils/auth');
const { asyncHandler, httpError } = require('../utils/http');
const { postAttributes, postInclude, postOrder } = require('../utils/post-query');
const { markSavedPosts } = require('../utils/saved-posts');
const { buildDashboardTabs, normalizeDashboardTab } = require('../utils/dashboard-tabs');

const getTags = () =>
  Tag.findAll({
    attributes: ['id', 'name', 'slug', 'color_token'],
    order: [['name', 'ASC']]
  });

router.get(
  '/',
  withAuth,
  asyncHandler(async (req, res) => {
    const activeTab = normalizeDashboardTab(req.query.tab);
    const [postData, tagData, savedPostData, commentData] = await Promise.all([
      Post.findAll({
        where: {
          user_id: req.session.user_id
        },
        attributes: postAttributes(),
        include: postInclude(),
        order: postOrder()
      }),
      getTags(),
      SavedPost.findAll({
        where: {
          user_id: req.session.user_id
        },
        attributes: ['post_id', 'created_at'],
        include: [
          {
            model: Post,
            attributes: postAttributes(),
            include: postInclude()
          }
        ],
        order: [['created_at', 'DESC']]
      }),
      Comment.findAll({
        where: {
          user_id: req.session.user_id
        },
        attributes: ['id', 'comment_text', 'post_id', 'created_at'],
        include: [
          {
            model: Post,
            attributes: ['id', 'title']
          }
        ],
        order: [['created_at', 'DESC']]
      })
    ]);
    const posts = await markSavedPosts(postData, req.session.user_id);
    const tags = tagData.map(tag => tag.get({ plain: true }));
    const savedPosts = savedPostData
      .map(savedPost => savedPost.post)
      .filter(Boolean)
      .map(post => ({
        ...post.get({ plain: true }),
        is_saved: true
      }));
    const comments = commentData.map(comment => comment.get({ plain: true }));

    res.render('dashboard', {
      posts,
      tags,
      savedPosts,
      comments,
      tabs: buildDashboardTabs(activeTab),
      showPostsTab: activeTab === 'posts',
      showSavedTab: activeTab === 'saved',
      showCommentsTab: activeTab === 'comments',
      loggedIn: true
    });
  })
);

router.get(
  '/edit/:id',
  withAuth,
  asyncHandler(async (req, res) => {
    const [postData, tagData] = await Promise.all([
      Post.findOne({
        where: {
          id: req.params.id,
          user_id: req.session.user_id
        },
        attributes: postAttributes(),
        include: postInclude()
      }),
      getTags()
    ]);

    if (!postData) {
      throw httpError(404, 'No post found for your account with this id.');
    }

    const post = postData.get({ plain: true });
    const selectedTagIds = new Set(post.tags.map(tag => tag.id));
    const tags = tagData.map(tag => {
      const plainTag = tag.get({ plain: true });

      return {
        ...plainTag,
        selected: selectedTagIds.has(plainTag.id)
      };
    });

    res.render('edit-post', {
      post,
      tags,
      loggedIn: true
    });
  })
);

module.exports = router;
