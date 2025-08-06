const { body, check } = require('express-validator');

exports.postValidation = [
  body('caption')
    .trim()
    .notEmpty()
    .withMessage('Caption is required'),

  check('files')
    .custom((value, { req }) => {
      const files = req.files;

      // Must have at least one file (image or video)
      if (!files || (!files.images && !files.videos)) {
        throw new Error("At least one image or video is required.");
      }

      const hasImages = files.images && files.images.length > 0;
      const hasVideos = files.videos && files.videos.length > 0;

      if (!hasImages && !hasVideos) {
        throw new Error("Upload at least one image or one video.");
      }

      return true;
    })
];
