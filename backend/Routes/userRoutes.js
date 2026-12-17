const express=require('express')
const userController=require('../controllers/userController')
const authMiddleware=require('../middleware/authMiddleware')
const upload = require("../middleware/uploadMiddleware");


const router=express.Router();

router.get('/profile',
    authMiddleware,
    userController.getProfile
);

router.get(
    "/profile/:userId",
    authMiddleware,
    userController.getUserProfile
);

router.put(
    "/profile",
    authMiddleware,
    upload.single("profile_image"),
    userController.updateProfile
);



router.get(
    "/search",
    authMiddleware,
    userController.searchUsers
);

router.get(
    "/suggestions",
    authMiddleware,
    userController.getSuggestions
);

module.exports=router;

// GET http://localhost:3000/api/users/profile

// GET http://localhost:3000/api/users/search?search=roh