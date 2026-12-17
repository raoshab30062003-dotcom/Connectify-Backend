const express = require("express");
const MessageController = require("../controllers/messageController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/conversations", authMiddleware, MessageController.getConversations);
router.get("/conversations/:userId/start", authMiddleware, MessageController.startConversation);
router.get("/:conversationId", authMiddleware, MessageController.getMessages);
router.post("/", authMiddleware, MessageController.sendMessage);

module.exports = router;