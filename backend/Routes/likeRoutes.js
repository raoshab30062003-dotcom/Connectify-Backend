const express = require("express");

const LikeController = require("../controllers/likeController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
    "/:postId",
    authMiddleware,
    LikeController.likePost
);

router.delete(
    "/:postId",
    authMiddleware,
    LikeController.unlikePost
);

module.exports = router;


// POST      /api/likes/:postId
// DELETE    /api/likes/:postId
