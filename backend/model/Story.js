const db = require("../config/db");

class Story {

    // Create a new story
    static async create(
        userId,
        mediaUrl,
        mediaType,
        expiresAt
    ) {
        const [result] = await db.execute(
            `INSERT INTO stories
            (user_id, media_url, media_type, expires_at)
            VALUES (?, ?, ?, ?)`,
            [
                userId,
                mediaUrl,
                mediaType,
                expiresAt
            ]
        );

        return result;
    }

    // Find story by ID
    static async findById(storyId) {
        const [rows] = await db.execute(
            `SELECT *
             FROM stories
             WHERE id = ?`,
            [storyId]
        );

        return rows[0];
    }

    // Get active stories
  static async getStoriesForUser(userId) {

    const [rows] = await db.execute(
        `SELECT
            stories.id,
            stories.user_id,
            stories.media_url,
            stories.media_type,
            stories.created_at,
            stories.expires_at,
            users.name,
            users.profile_image
        FROM stories
        JOIN users
            ON stories.user_id = users.id

        WHERE stories.expires_at > NOW()

        AND (
            stories.user_id = ?

            OR EXISTS (
                SELECT 1
                FROM friend_requests fr
                WHERE fr.status = 'accepted'
                AND (
                    (fr.sender_id = ? AND fr.receiver_id = stories.user_id)
                    OR
                    (fr.receiver_id = ? AND fr.sender_id = stories.user_id)
                )
            )

            OR EXISTS (
                SELECT 1
                FROM follows f
                WHERE f.follower_id = ?
                AND f.following_id = stories.user_id
            )
        )

        ORDER BY stories.created_at DESC`,
        [
            userId,
            userId,
            userId,
            userId   // 👈 naya parameter, follows check ke liye
        ]
    );

    return rows;
}

    static async delete(storyId, userId) {
    const [result] = await db.execute(
        `DELETE FROM stories
         WHERE id = ?
         AND user_id = ?`,
        [storyId, userId]
    );

    return result;
}
}

module.exports = Story;