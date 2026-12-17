const Message = require("../model/Message");
const FriendRequest = require("../model/FriendRequest");
const Follow = require("../model/Follow");
class MessageService {

    // Mutual connection check — sirf accepted friend request wale chat kar sakte hain
static async canChat(userA, userB) {
    const idA = Number(userA);
    const idB = Number(userB);

    console.log("========== CAN CHAT ==========");
    console.log("USER A:", idA);
    console.log("USER B:", idB);

    if (idA === idB) {
        console.log("RESULT: SAME USER");
        return false;
    }

    // Check friend request
    const relationship = await FriendRequest.findActiveRelationship(
        idA,
        idB
    );

    console.log("FRIEND REQUEST:", relationship);

    if (
        relationship &&
        relationship.status &&
        relationship.status.toLowerCase() === "accepted"
    ) {
        console.log("RESULT: ACCEPTED FRIEND REQUEST ✅");
        return true;
    }

    // Check mutual follow
    const mutualFollowers = await Follow.areMutualFollowers(
        idA,
        idB
    );

    console.log("MUTUAL FOLLOW:", mutualFollowers);

    console.log(
        "FINAL CHAT PERMISSION:",
        mutualFollowers ? "ALLOWED ✅" : "DENIED ❌"
    );

    return mutualFollowers;
}

    static async startConversation(userA, userB) {
        const allowed = await MessageService.canChat(userA, userB);

        if (!allowed) {
            throw new Error("You can only chat with mutual friends");
        }

        const conversationId = await Message.findOrCreateConversation(userA, userB);
        return conversationId;
    }

    static async sendMessage(senderId, receiverId, text) {
        if (!text || text.trim() === "") {
            throw new Error("Message cannot be empty");
        }

        const allowed = await MessageService.canChat(senderId, receiverId);
        if (!allowed) {
            throw new Error("You can only chat with mutual friends");
        }

        const conversationId = await Message.findOrCreateConversation(senderId, receiverId);
        const result = await Message.createMessage(conversationId, senderId, text.trim());

        return {
            id: result.insertId,
            conversation_id: conversationId,
            sender_id: senderId,
            text: text.trim(),
            created_at: new Date(),
        };
    }

    static async getMessages(conversationId, userId) {
        const isParticipant = await Message.verifyParticipant(conversationId, userId);

        if (!isParticipant) {
            throw new Error("You are not part of this conversation");
        }

        const messages = await Message.getMessages(conversationId);
        await Message.markAsRead(conversationId, userId);

        return messages;
    }

    static async getUserConversations(userId) {
        return await Message.getUserConversations(userId);
    }

    static async markRead(conversationId, userId) {
     const isParticipant = await Message.verifyParticipant(conversationId, userId);
    if (!isParticipant) {
        throw new Error("You are not part of this conversation");
    }
    await Message.markAsRead(conversationId, userId);
}
}

module.exports = MessageService;