// middleware/postUploads.middleare.js
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|webm/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (allowedTypes.test(ext) && allowedTypes.test(mime)) {
    cb(null, true);
  } else {
    cb(new Error("Only image or video files are allowed."), false);
  }
};

const uploadPost = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 
  }
}).fields([
  { name: "images", maxCount: 5 },
  { name: "videos", maxCount: 2 }
]);

module.exports = uploadPost;
