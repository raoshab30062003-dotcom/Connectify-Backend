const express = require("express");

const PostController = require("../controllers/postController");

const authMiddleware = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();


// =====================================================
// CREATE POST
// Supports:
// 1 file
// OR
// multiple files (maximum 10)
// =====================================================

router.post(
    "/",
    authMiddleware,
    upload.uploadMultiple,
    PostController.createPost
);


// =====================================================
// GET FEED
// =====================================================

router.get(
    "/feed",
    authMiddleware,
    PostController.getFeed
);


// =====================================================
// DELETE POST
// =====================================================

router.delete(
    "/:postId",
    authMiddleware,
    PostController.deletePost
);


// =====================================================
// GET USER POSTS
// =====================================================

router.get(
    "/user/:userId",
    authMiddleware,
    PostController.getUserPosts
);


// =====================================================
// EXPLORE
// =====================================================

router.get(
    "/explore",
    authMiddleware,
    PostController.getExplorePosts
);


module.exports = router;


// GET http://localhost:3000/api/posts/feed