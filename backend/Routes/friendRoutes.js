const express = require("express");

const FriendController = require("../controllers/friendController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
    "/request",
    authMiddleware,
    FriendController.sendRequest
);

router.get(
    "/requests",
    authMiddleware,
    FriendController.getIncomingRequests
);

router.patch(
    "/request/:requestId/accept",
    authMiddleware,
    FriendController.acceptRequest
);

router.patch(
    "/request/:requestId/reject",
    authMiddleware,
    FriendController.rejectRequest
);

router.get(
    "/",
    authMiddleware,
    FriendController.getFriends
);

module.exports = router;

// POST http://localhost:3000/api/friends/request

