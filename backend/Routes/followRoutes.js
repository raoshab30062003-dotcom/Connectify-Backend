const express = require("express");

const FollowController = require("../controllers/followController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
    "/:userId/follow",
    authMiddleware,
    FollowController.follow
);

router.delete(
    "/:userId/follow",
    authMiddleware,
    FollowController.unfollow
);

router.get(
    "/:userId/follow-status",
    authMiddleware,
    FollowController.getFollowStatus
);

router.get(
    "/:userId/followers-count",
    authMiddleware,
    FollowController.getFollowersCount
);

router.get(
    "/:userId/following-count",
    authMiddleware,
    FollowController.getFollowingCount
);

module.exports = router;