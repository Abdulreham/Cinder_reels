const express = require('express');
const router = express.Router();
const {followUser, getFollowers, getFollowings, getFollowRequests, acceptRequest, rejectRequest} = require('../controllers/Follow.Unfollow.controllers')
const verifyToken = require('../middleware/auth.middleware');



router.post('/follow/:userToFollow', verifyToken, followUser);
router.get('/followers', verifyToken, getFollowers);
router.get('/followings', verifyToken, getFollowings);
router.get('/Following/requests', verifyToken, getFollowRequests );
router.post('/accept/:requesterId', verifyToken, acceptRequest);
router.post('/reject/:requesterId', verifyToken, rejectRequest);

module.exports = router;