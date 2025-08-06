const {body, check} = require('express-validator');

exports.registerValidation = [
    body('email').trim().isEmail().
    withMessage('Invalid email formate'),
    body('password').trim().isLength({min: 6}).
    withMessage("Password must be at least 6 characters long"),
    body('confirmpassword').trim().
    custom((value, {req})=> {
        if(value !== req.body.password){
            throw new Error("password do not match");
        }
        return true
    })
];

exports.loginValidation = [
    body('email').trim().isEmail().
    withMessage('Invalid email formate'),
    body('password').trim().isLength({min: 6}).
    withMessage("Password must be at least 6 characters long")
]




exports.profileValidation = [
    check("profilePic").custom((value, { req }) => {
        if (!req.file) {
          throw new Error("Profile picture is required");
        }
      
        const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
        if (!allowedTypes.includes(req.file.mimetype)) {
          throw new Error("Only JPEG and PNG images are allowed");
        }
      
        return true;
      }),
      
    body('username').trim(),
    body('gender').trim(),
    body('dob').isDate().withMessage("Invalid date format"),
    body('about'),
];



