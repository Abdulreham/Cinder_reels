const { validationResult } = require('express-validator');
const Post = require('../model/post'); 
const Like = require('../model/like')

const userprofile = require('../model/userprofile')
const Comment = require('../model/comments');
const Share = require('../model/shares')
const Follow = require('../model/follow')


// Create a new post
exports.createPost = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      errors: errors.array(),
      message: 'Invalid data'
    });
  }

  const userId = req.userId; 
  const { caption } = req.body;

  try {
    const images = req.files['images'] || [];
    const videos = req.files['videos'] || [];

    if (images.length === 0 && videos.length === 0) {
      return res.status(400).json({ message: 'At least one image or video is required' });
    }

    const mediaFiles = [];

    if (images.length > 0) {
      images.forEach(file => {
        mediaFiles.push({ type: 'image', fileName: file.filename });
      });
    }

    if (videos.length > 0) {
      videos.forEach(file => {
        mediaFiles.push({ type: 'video', fileName: file.filename });
      });
    }

    const newPost = await Post.create({
      userId,
      caption,
      media: mediaFiles
    });

    res.status(201).json({ message: 'Post created successfully', post: newPost });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};



//getSinglepost
exports.getSinglePost = async (req, res) => {
  const { postId } = req.params;
  try {
    const post = await Post.findById(postId).populate({
      path: 'userId',
      select: '_id'
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const profile = await userprofile.findOne({ userId: post.userId._id });

    const [LikeCount, commentCount, shareCount] = await Promise.all([
      Like.countDocuments({ postId }),
      Comment.countDocuments({ postId }),
      Share.countDocuments({ postId })
    ]);

    const comments = await Comment.find({ postId }).populate({
      path: 'userId',
      select: '_id',
    });

    const commentData = await Promise.all(comments.map(async (comment) => {
      const commenterProfile = await userprofile.findOne({ userId: comment.userId._id });
      return {
        _id: comment._id,
        text: comment.text,
        createdAt: comment.createdAt,
        user: {
          userId: comment.userId._id,
          username: commenterProfile?.username || "Unknown",
          profilePic: commenterProfile?.profilePic || "default.jpg"
        }
      };
    }));
    console.log("Requested postId:", postId);
    res.status(200).json({
      message: "Post fetched",
      post: {
        _id: post._id,
        caption: post.caption,
        media: post.media,
        createdAt: post.createdAt,
        likes: LikeCount,
        comments: commentCount,
        shares: shareCount,
        commentList: commentData, // remove if not needed
        user: {
          userId: post.userId._id,
          username: profile?.username || "Unknown",
          profilePic: profile?.profilePic || "default.jpg"
        }
      }
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



 
//get all post (Single user)

exports.getUserPosts = async (req, res) => {
  const userId = req.userId;

  
    try {
      const posts = await Post.find({ userId }).sort({ createdAt: -1 }); 
  
      const profile = await userprofile.findOne({ userId });
  
      if (!profile) {
        return res.status(404).json({ message: "User profile not found" });
      }
      const formattedPosts = posts.map(post => ({
        _id: post._id,
        caption: post.caption,
        media: post.media,
        createdAt: post.createdAt,
        user: {
          userId: post.userId,
          username: profile.username || "Unknown",
          profilePic: profile.profilePic || "default.jpg"
        }
      }));
  
      res.status(200).json({
        message: "User posts fetched",
        posts: formattedPosts
      });
  
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  };



  



  // all app posts

  exports.getAllPostsFull = async (req, res) => {
    try {
      const currentUserId = req.userId; 
  
      const allPosts = await Post.find().sort({ createdAt: -1 });
  
      const formatted = await Promise.all(allPosts.map(async (post) => {
        const profile = await userprofile.findOne({ userId: post.userId });
        if (!profile) return null; 
  
        const isPrivate = profile.isPrivate;
        const isOwner = post.userId.equals(currentUserId);
  
        const isFollowing = await Follow.findOne({
          followerId: currentUserId,
          followingId: post.userId,
        });
  
        const canView = !isPrivate || isOwner || isFollowing;
        if (!canView) return null; 
  
        
        const likeCount = await Like.countDocuments({ postId: post._id });
        const commentCount = await Comment.countDocuments({ postId: post._id });
        const shareCount = await Share.countDocuments({ postId: post._id });
  
      
        const comments = await Comment.find({ postId: post._id }).populate('userId');
  
        const commentList = await Promise.all(comments.map(async (comment) => {
          const commenter = await userprofile.findOne({ userId: comment.userId._id });
          return {
            _id: comment._id,
            text: comment.text,
            createdAt: comment.createdAt,
            user: {
              userId: comment.userId._id,
              username: commenter?.username || "Unknown",
              profilePic: commenter?.profilePic || "default.jpg",
            },
          };
        }));
  
        return {
          _id: post._id,
          caption: post.caption,
          media: post.media,
          createdAt: post.createdAt,
          likes: likeCount,
          comments: commentCount,
          shares: shareCount,
          isFollowing: !!isFollowing,
          commentList,
          user: {
            userId: post.userId,
            username: profile.username || "Unknown",
            profilePic: profile.profilePic || "default.jpg",
          },
        };
      }));
  
   
      const visiblePosts = formatted.filter(p => p !== null);
  
      res.status(200).json({
        message: "All posts with full info fetched",
        posts: visiblePosts,
      });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  };
  



//Feedposts
  exports.getFeedPosts = async (req, res) => {
    try {
      const currentUserId = req.userId;
  
      const following = await Follow.find({ follower: currentUserId }).select('following');
      const followingIds = following.map(f => f.following.toString());
  
      followingIds.push(currentUserId.toString());
  
      const posts = await Post.find({ userId: { $in: followingIds } }).sort({ createdAt: -1 });
  
      const formatted = await Promise.all(posts.map(async (post) => {
        const profile = await UserProfile.findOne({ userId: post.userId });
        if (!profile) return null;
  
        const comments = await Comment.find({ postId: post._id }).populate('userId');
        const commentList = await Promise.all(comments.map(async (comment) => {
          const commenter = await UserProfile.findOne({ userId: comment.userId._id });
          return {
            _id: comment._id,
            text: comment.text,
            createdAt: comment.createdAt,
            user: {
              userId: comment.userId._id,
              username: commenter?.username || "Unknown",
              profilePic: commenter?.profilePic || "default.jpg",
            },
          };
        }));
  
        const likeCount = await Like.countDocuments({ postId: post._id });
        const commentCount = comments.length;
        const shareCount = await Share.countDocuments({ postId: post._id });
  
        return {
          _id: post._id,
          caption: post.caption,
          media: post.media,
          createdAt: post.createdAt,
          likes: likeCount,
          comments: commentCount,
          shares: shareCount,
          commentList,
          user: {
            userId: post.userId,
            username: profile.username,
            profilePic: profile.profilePic,
          },
        };
      }));
  
      res.status(200).json({
        message: "Feed posts fetched successfully",
        posts: formatted.filter(Boolean), // remove nulls
      });
  
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  };




  //api/posts/media-only
  // exports.getMediaOnlyPosts = async (req, res) => {
  //   try {
  //     const posts = await Post.find({}, { media: 1, _id: 1 }).sort({ createdAt: -1 });
  
  //     res.status(200).json({
  //       message: "Media-only posts fetched",
  //       posts
  //     });
  //   } catch (err) {
  //     res.status(500).json({ message: "Server error", error: err.message });
  //   }
  // };