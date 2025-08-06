const User = require('../model/user'); 
const { validationResult } = require("express-validator");
const bcrypt = require("bcrypt");
const generateToken = require('../utils/generateToken');
const UserProfile = require('../model/userprofile');
const Follow = require('../model/follow');
const Post = require('../model/post');





// Register User
exports.registerUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      errors: errors.array(),
      message: "Invalid data"
    });
  }

  const { email, password, confirmpassword } = req.body;

  try {
    const existingUser = await User.findOne({ email }); 
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    if (password !== confirmpassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const hashPassword = await bcrypt.hash(password, 12);
    const hashConfirm = await bcrypt.hash(confirmpassword, 12);

const newUser = await User.create({
  email,
  password: hashPassword,
  confirmpassword: hashConfirm
});

    res.status(201).json({ message: "User created", user: newUser });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Login User
exports.loginUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      errors: errors.array(),
      message: "Invalid data"
    });
  }

  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }); 
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = generateToken(user._id, user.email);

    res.status(200).json({ message: "Login successful", user, token });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  const userId = req.userId;

  try {
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully", user: deletedUser });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};





//create profile
exports.profilecreate = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array(), message: "Invalid data" });
  }

  const userId = req.userId;

  if (!userId) {
    return res.status(403).json({ message: "User not authenticated" });
  }

  const profilePic = req.file ? req.file.filename : "default.jpg";
  const { username, gender, dob, about } = req.body;
  const isPrivate = req.body.isPrivate === 'true';
  try {
    const existingProfile = await UserProfile.findOne({ userId });
    if (existingProfile) {
      return res.status(409).json({ message: "Profile already exists for this user." });
    }

    const profile = await UserProfile.create({
      userId,
      profilePic,
      username,
      gender,
      dob,
      about,
      isPrivate: isPrivate 
    });

    res.status(200).json({ message: "Profile setup completed", profile });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};






//getprofile
exports.getProfile = async (req, res) => {
  const userId = req.userId;

  try {
    const findProfile = await UserProfile.findOne({ userId });
    if (!findProfile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const followers = await Follow.find({ following: userId }).select('follower');
    const following = await Follow.find({ follower: userId }).select('following');
    const posts = await Post.find({ userId }).select('_id');

    res.status(200).json({
      message: "User profile fetched",
      data: {
        profile: {
          _id: findProfile._id,
          userId: findProfile.userId,
          profilePic: findProfile.profilePic,
          username: findProfile.username,
          gender: findProfile.gender,
          dob: findProfile.dob,
          about: findProfile.about,
          isPrivate: findProfile.isPrivate, 
        },
        stats: {
          totalFollowers: followers.length,
          followerIds: followers.map(f => f.follower),
          totalFollowing: following.length,
          followingIds: following.map(f => f.following),
          totalPosts: posts.length,
          postIds: posts.map(p => p._id)
        }
      }
    });

  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};


//update profile

exports.profileupdate = async (req,res) => {
  const userId = req.userId;

  if (!req.body) {
    return res.status(400).json({ message: "Missing body content" });
  }

  const profilePic = req.file ? req.file.filename : "default.jpg";

  const { username, gender, dob, about,isPrivate } = req.body;
try
  {
    const editProfile = await UserProfile.findOne({userId});
    if(!editProfile){
      res.status(400).json({message:"user not found"})
    }
    if(profilePic)  editProfile.profilePic = profilePic;
    if(username)    editProfile.username = username;
    if(gender)    editProfile.gender = gender;
    if(dob)    editProfile.dob = dob;
    if(about)    editProfile.about = about;
    if (typeof isPrivate !== "undefined") {
      editProfile.isPrivate = isPrivate === "true";
    }

   await editProfile.save();
   res.status(200).json({message: "details updated", editProfile}) 
  }

  
  catch(err){
    return res.status(500).json({
        message: "server error", error: err.message
      })
}

}