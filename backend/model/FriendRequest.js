const db = require("../config/db");

class FriendRequest {

    static async create(senderId, receiverId) {

        const [result] = await db.execute(
            `INSERT INTO friend_requests
             (sender_id, receiver_id)
             VALUES (?, ?)`,
            [senderId, receiverId]
        );

        return result;
    }

    static async getIncomingRequests(userId) {

    const [rows] = await db.execute(
        `SELECT
            fr.id,
            fr.sender_id,
            u.name AS sender_name,
            u.email AS sender_email,
            u.profile_image AS sender_profile_image,
            fr.status,
            fr.created_at
         FROM friend_requests fr
         JOIN users u
            ON fr.sender_id = u.id
         WHERE fr.receiver_id = ?
         AND fr.status = 'pending'
         ORDER BY fr.created_at DESC`,
        [userId]
    );

    return rows;
    }
     
    static async acceptRequest(requestId, userId) {

    const [result] = await db.execute(
        `UPDATE friend_requests
         SET status = 'accepted'
         WHERE id = ?
         AND receiver_id = ?
         AND status = 'pending'`,
        [requestId, userId]
    );

    return result;
    }

     static async rejectRequest(requestId, userId) {

    const [result] = await db.execute(
        `UPDATE friend_requests
         SET status = 'rejected'
         WHERE id = ?
         AND receiver_id = ?
         AND status = 'pending'`,
        [requestId, userId]
    );

    return result;
    }

     static async getFriends(userId) {

    const [rows] = await db.execute(
        `SELECT
            CASE
                WHEN fr.sender_id = ? THEN fr.receiver_id
                ELSE fr.sender_id
            END AS friend_id,
            u.name AS friend_name,
            u.email AS friend_email,
            u.profile_image AS friend_profile_image
         FROM friend_requests fr
         JOIN users u
            ON u.id = CASE
                WHEN fr.sender_id = ? THEN fr.receiver_id
                ELSE fr.sender_id
            END
         WHERE (fr.sender_id = ? OR fr.receiver_id = ?)
         AND fr.status = 'accepted'
         ORDER BY fr.created_at DESC`,
        [userId, userId, userId, userId]
    );

    return rows;
    }

     static async findById(requestId, userId) {

    try {

        console.log("FIND REQUEST:", {
            requestId,
            userId
        });

        const [rows] = await db.execute(
            `SELECT sender_id, receiver_id
             FROM friend_requests
             WHERE id = ?
             AND receiver_id = ?
             AND status = 'pending'`,
            [requestId, userId]
        );

        console.log("FIND RESULT:", rows);

        return rows[0];

    } catch (error) {

        console.log("FIND BY ID ERROR:", error);

        throw error;
    }
     }
    
      static async findActiveRelationship(userId1, userId2) {
    const [rows] = await db.execute(
        `SELECT id, sender_id, receiver_id, status
         FROM friend_requests
         WHERE
             (
                 (sender_id = ? AND receiver_id = ?)
                 OR
                 (sender_id = ? AND receiver_id = ?)
             )
             AND LOWER(status) IN ('pending', 'accepted')
         ORDER BY id DESC
         LIMIT 1`,
        [
            userId1,
            userId2,
            userId2,
            userId1
        ]
    );

    console.log("FIND ACTIVE RELATIONSHIP:", {
        userId1,
        userId2,
        rows
    });

    return rows[0];
}
     

}

module.exports = FriendRequest;