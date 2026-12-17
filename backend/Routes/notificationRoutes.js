const express = require("express");

const NotificationController = require("../controllers/notificationController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
    "/",
    authMiddleware,
    NotificationController.getNotifications
);

router.patch(
    "/:notificationId/read",
    authMiddleware,
    NotificationController.markAsRead
);

router.get(
    "/unread-count",
    authMiddleware,
    NotificationController.getUnreadCount
);

router.delete(
    "/:notificationId",
    authMiddleware,
    NotificationController.deleteNotification
);

module.exports = router;

//GET /api/notifications
// PATCH /api/notifications/:notificationId/read