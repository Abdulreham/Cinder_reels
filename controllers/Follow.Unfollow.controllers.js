const Follow = require('../model/follow');
const UserProfile = require('../model/userprofile');





// Follow a user
exports.followUser = async (req, res) => {
  const followerId = req.userId; 
  const followingId = req.params.userToFollow; 
  if (followerId === followingId) {
    return res.status(400).json({ message: "You can't follow yourself" });
  }

  try {
    const targetProfile = await UserProfile.findOne({ userId: followingId });

    if (!targetProfile) {
      return res.status(404).json({ message: "Target user not found" });
    }

    const existingFollow = await Follow.findOne({ follower: followerId, following: followingId });

    if (existingFollow) {
      await Follow.findOneAndDelete({ follower: followerId, following: followingId });
      return res.status(200).json({ message: "Unfollowed successfully" });
    }

    if (targetProfile.isPrivate) {
      if (targetProfile.followRequests?.includes(followerId)) {
        return res.status(400).json({ message: "Follow request already sent" });
      }

      if (!targetProfile.followRequests) targetProfile.followRequests = [];

      targetProfile.followRequests.push(followerId);
      await targetProfile.save();

      return res.status(200).json({ message: "Follow request sent" });
    }

    const follow = await Follow.create({ follower: followerId, following: followingId });
    return res.status(201).json({ message: "Followed successfully", follow });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

  


  // GET followers
exports.getFollowers = async (req, res) => {
  try {
    const userId = req.userId; 

    const followers = await Follow.find({ following: userId }).populate({
      path: 'follower',
      select: '_id',
    });

    const followerProfiles = await Promise.all(
      followers.map(async (entry) => {
        const profile = await UserProfile.findOne({ userId: entry.follower._id });
        return {
          userId: entry.follower._id,
          username: profile?.username || "Unknown",
          profilePic: profile?.profilePic || "default.jpg",
        };
      })
    );

    res.status(200).json({ message: "Followers list fetched", followers: followerProfiles });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};




// GET /api/followings
exports.getFollowings = async (req, res) => {
  try {
    const userId = req.userId; 

    const followings = await Follow.find({ follower: userId }).populate({
      path: 'following',
      select: '_id',
    });

    const followingProfiles = await Promise.all(
      followings.map(async (entry) => {
        const profile = await UserProfile.findOne({ userId: entry.following._id });
        return {
          userId: entry.following._id,
          username: profile?.username || "Unknown",
          profilePic: profile?.profilePic || "default.jpg",
        };
      })
    );

    res.status(200).json({ message: "Followings list fetched", followings: followingProfiles });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};





// GET follow/requests
exports.getFollowRequests = async (req, res) => {
  const userId = req.userId;

  const profile = await UserProfile.findOne({ userId });
  if (!profile || !profile.followRequests?.length) {
    return res.status(200).json({ message: "No follow requests", requests: [] });
  }

  const requestProfiles = await Promise.all(
    profile.followRequests.map(async (id) => {
      const userProfile = await UserProfile.findOne({ userId: id });
      return {
        userId: id,
        username: userProfile?.username || "Unknown",
        profilePic: userProfile?.profilePic || "default.jpg",
      };
    })
  );

  res.status(200).json({ message: "Follow requests fetched", requests: requestProfiles });
};





//accept request
exports.acceptRequest = async (req, res) => {
  const userId = req.userId;
  const requesterId = req.params.requesterId;

  const profile = await UserProfile.findOne({ userId });
  if (!profile.followRequests.includes(requesterId)) {
    return res.status(400).json({ message: "No such follow request" });
  }

  
  await Follow.create({ follower: requesterId, following: userId });

  
  profile.followRequests = profile.followRequests.filter(id => id.toString() !== requesterId);
  await profile.save();

  res.status(200).json({ message: "Follow request accepted" });
};


//reject the request
exports.rejectRequest = async (req, res) => {
  const userId = req.userId;
  const requesterId = req.params.requesterId;

  const profile = await UserProfile.findOne({ userId });
  if (!profile) {
    return res.status(404).json({ message: "User profile not found" });
  }

  const requestExists = profile.followRequests.includes(requesterId);
  if (!requestExists) {
    return res.status(400).json({ message: "No follow request from this user" });
  }

  profile.followRequests = profile.followRequests.filter(id => id.toString() !== requesterId);
  await profile.save();

  res.status(200).json({ message: "Follow request rejected" });
};

