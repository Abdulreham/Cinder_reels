const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  caption: {
    type: String,
    required: true
  },
  media: [
    {
      type: {
        type: String, 
        enum: ['image', 'video'],
        required: true
      },
      fileName: {
        type: String,
        required: true
      }
    }
  ],
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});





const Post = mongoose.model('Post', postSchema);

module.exports = Post 
