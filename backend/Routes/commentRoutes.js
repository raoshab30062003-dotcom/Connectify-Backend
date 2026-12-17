const express = require("express");

const CommentController = require("../controllers/commentController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
    "/:postId",
    authMiddleware,
    CommentController.createComment
);

router.get(
    "/:postId",
    authMiddleware,
    CommentController.getComments
);

router.delete(
    "/:commentId",
    authMiddleware,
    CommentController.deleteComment
);

module.exports = router;