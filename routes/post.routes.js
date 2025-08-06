const express = require('express');
const router = express.Router();
const uploadPost = require('../middleware/postUploads.middleare');
const { postValidation } = require('../utils/post.utils');
const { createPost , getSinglePost, getUserPosts, getAllPostsFull, getFeedPosts} = require('../controllers/post.controller');
const {likePost, commentPost, sharePost} = require('../controllers/interaction.controller')
const verifyToken = require('../middleware/auth.middleware');

router.post('/create', verifyToken, uploadPost, postValidation, createPost);
router.get('/user/posts', verifyToken, getUserPosts);
router.get('/all/full', verifyToken, getAllPostsFull);
router.get('/feed',verifyToken, getFeedPosts )
router.get('/:postId', verifyToken, getSinglePost);
router.post('/:postId/like', verifyToken, likePost);
router.post('/:postId/comment', verifyToken, commentPost);
router.post('/:postId/share', verifyToken, sharePost);

module.exports = router;
