const mongoose = require("mongoose");

const userProfileSchema = new mongoose.Schema({
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
    profilePic: {
        type: String, 
        default: "default.jpg", 
      },
      username:{
        type: String,
        required: true,
      },
      gender:{
        type:String,
        required:true,
      },
      dob:{
        type:Date,
        required:true,
      },
      about:{
        type:String,
        required:true
      },
      isPrivate: { type: Boolean, default: false },
      followRequests: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }]        

});

module.exports = mongoose.model('UserProfile', userProfileSchema);