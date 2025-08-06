const Like = require('../model/like'); // ✅ correct path
const Comment = require('../model/comments');
const Share = require('../model/shares')




//like a post 

exports.likePost = async (req,res) => {
  const userId = req.userId;
  const { postId } = req.params;

  try {
    const existingLike = await Like.findOne({ userId, postId });
    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id });
      return res.status(200).json({ message: 'Post unliked' });
    } else {
      const like = await Like.create({ userId, postId });
      return res.status(201).json({ message: 'Post liked', like });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}




//  Unlike a post
exports.unlikePost = async (req, res) => {
  const userId = req.userId;
  const { postId } = req.params;
  
  try {
    const result = await Like.findOneAndDelete({ userId, postId });
    if (!result) {
      return res.status(404).json({ message: 'Like not found' });
    }

    res.status(200).json({ message: 'Post unliked' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

//  Add a comment
exports.commentPost = async (req, res) => {
  const userId = req.userId;
  const { postId } = req.params;
  const { text } = req.body;

  try {
    const comment = await Comment.create({ userId, postId, text });
    res.status(201).json({ message: 'Comment added', comment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

//  Share a post
exports.sharePost = async (req, res) => {
  const userId = req.userId;
const { postId } = req.params;
  try {
    const share = await Share.create({ userId, postId });
    res.status(201).json({ message: 'Post shared', share });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};






