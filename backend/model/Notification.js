const db = require("../config/db");

class Notification {

 static async create(
    senderId,
    receiverId,
    type,
    postId,
    requestId,
    message
) {
    const [result] = await db.execute(
        `INSERT INTO notifications
        (sender_id, receiver_id, type, post_id, request_id, message)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            senderId,
            receiverId,
            type,
            postId,
            requestId,
            message
        ]
    );

    return result;
}

  static async getNotifications(userId) {

    const [rows] = await db.execute(
        `SELECT
            n.id,
            n.sender_id,
            u.name AS sender_name,
            u.profile_image AS sender_profile_image,
            n.receiver_id,
            n.type,
            n.post_id,
            n.request_id,
            n.message,
            n.is_read,
            n.created_at
         FROM notifications n
         JOIN users u
            ON n.sender_id = u.id
         WHERE n.receiver_id = ?
         ORDER BY n.created_at DESC`,
        [userId]
    );

    return rows;
}

   
    static async markAsRead(notificationId, userId) {

    const [result] = await db.execute(
        `UPDATE notifications
         SET is_read = 1
         WHERE id = ?
         AND receiver_id = ?`,
        [notificationId, userId]
    );

    return result;
    }

    static async getUnreadCount(userId) {

    const [rows] = await db.execute(
        `SELECT COUNT(*) AS unread_count
         FROM notifications
         WHERE receiver_id = ?
         AND is_read = 0`,
        [userId]
    );

    return rows[0].unread_count;
    }

    static async delete(notificationId, userId) {

    const [result] = await db.execute(
        `DELETE FROM notifications
         WHERE id = ?
         AND receiver_id = ?`,
        [notificationId, userId]
    );

    return result;
    }

}

module.exports = Notification;