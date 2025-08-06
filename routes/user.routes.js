const express = require('express');
const router = express.Router();

const {
  registerValidation,
  loginValidation,
  profileValidation
} = require("../utils/user.utils");

const {
  registerUser,
  loginUser,
  deleteUser,
  profilecreate,
  getProfile,
  profileupdate
} = require('../controllers/user.controller');

const upload = require("../middleware/uploads.middleware");
const verifyToken = require('../middleware/auth.middleware');

router.post('/register', registerValidation, registerUser);
router.post('/login', loginValidation, loginUser);

router.post('/createprofile', verifyToken, upload.single("profilePic"), profileValidation, profilecreate);
router.get("/profile", verifyToken, getProfile); // ✅ Now uses token instead of profileId
router.put('/updateprofile', verifyToken, upload.single("profilePic"), profileupdate);
router.delete('/deleteuser', verifyToken, deleteUser); // ✅ Optional but secured
module.exports = router;