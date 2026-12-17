const MessageService = require("../Services/messageService");

class MessageController {

    static async startConversation(req, res) {
        try {
            
            console.log("Authenticated user:", req.user);
            console.log("Target user ID:", req.params.userId);

            const { userId: otherUserId } = req.params;

             console.log("START CONVERSATION DEBUG:", {
            currentUserId: req.user,
            currentUserIdType: typeof req.user,
            otherUserId,
        });

            const conversationId = await MessageService.startConversation(
                req.user,
                Number(otherUserId)
            );
            res.status(200).json({ conversationId });
        } catch (error) {
            console.error("START CONVERSATION ERROR:", error);
            res.status(403).json({ message: error.message });
        }
    }

    static async sendMessage(req, res) {
        try {
            const { receiverId, text } = req.body;
            const message = await MessageService.sendMessage(req.user, receiverId, text);
            res.status(201).json({ message: "Message sent", data: message });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    static async getMessages(req, res) {
        try {
            const { conversationId } = req.params;
            const messages = await MessageService.getMessages(conversationId, req.user);
            res.status(200).json({ data: messages });
        } catch (error) {
            res.status(403).json({ message: error.message });
        }
    }

    static async getConversations(req, res) {
        try {
            const conversations = await MessageService.getUserConversations(req.user);
            res.status(200).json({ data: conversations });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

module.exports = MessageController;