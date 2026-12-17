const db = require("../config/db");

class Message {

    // Ek consistent order maintain karta hai (chhota ID pehle) taaki duplicate conversations na banein
    static normalizeIds(userA, userB) {
        return userA < userB ? [userA, userB] : [userB, userA];
    }

    static async findOrCreateConversation(userA, userB) {
        const [user1_id, user2_id] = Message.normalizeIds(userA, userB);

        const [existing] = await db.execute(
            `SELECT id FROM conversations WHERE user1_id = ? AND user2_id = ?`,
            [user1_id, user2_id]
        );

        if (existing.length > 0) {
            return existing[0].id;
        }

        const [result] = await db.execute(
            `INSERT INTO conversations (user1_id, user2_id) VALUES (?, ?)`,
            [user1_id, user2_id]
        );

        return result.insertId;
    }

    static async createMessage(conversationId, senderId, text) {
        const [result] = await db.execute(
            `INSERT INTO messages (conversation_id, sender_id, text) VALUES (?, ?, ?)`,
            [conversationId, senderId, text]
        );
        return result;
    }

    static async getMessages(conversationId) {
        const [rows] = await db.execute(
            `SELECT
                m.id,
                m.conversation_id,
                m.sender_id,
                m.text,
                m.is_read,
                m.created_at
             FROM messages m
             WHERE m.conversation_id = ?
             ORDER BY m.created_at ASC`,
            [conversationId]
        );
        return rows;
    }

    static async getUserConversations(userId) {
        const [rows] = await db.execute(
            `SELECT
                c.id AS conversation_id,
                CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END AS other_user_id,
                u.name AS other_user_name,
                u.profile_image AS other_user_profile_image,
                (
                    SELECT text FROM messages
                    WHERE conversation_id = c.id
                    ORDER BY created_at DESC LIMIT 1
                ) AS last_message,
                (
                    SELECT created_at FROM messages
                    WHERE conversation_id = c.id
                    ORDER BY created_at DESC LIMIT 1
                ) AS last_message_at,
                (
                    SELECT COUNT(*) FROM messages
                    WHERE conversation_id = c.id AND sender_id != ? AND is_read = 0
                ) AS unread_count
             FROM conversations c
             JOIN users u ON u.id = CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END
             WHERE c.user1_id = ? OR c.user2_id = ?
             ORDER BY last_message_at DESC`,
            [userId, userId, userId, userId, userId]
        );
        return rows;
    }

    static async markAsRead(conversationId, userId) {
        const [result] = await db.execute(
            `UPDATE messages SET is_read = 1
             WHERE conversation_id = ? AND sender_id != ? AND is_read = 0`,
            [conversationId, userId]
        );
        return result;
    }

    static async verifyParticipant(conversationId, userId) {
        const [rows] = await db.execute(
            `SELECT id FROM conversations
             WHERE id = ? AND (user1_id = ? OR user2_id = ?)`,
            [conversationId, userId, userId]
        );
        return rows.length > 0;
    }
}

module.exports = Message;