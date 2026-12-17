const db = require("../config/db");

class Like {

    static async create(userId, postId) {

        const [result] = await db.execute(
            `INSERT INTO likes
             (user_id, post_id)
             VALUES (?, ?)`,
            [userId, postId]
        );

        return result;
    }

    static async remove(userId, postId) {

        const [result] = await db.execute(
            `DELETE FROM likes
             WHERE user_id = ?
             AND post_id = ?`,
            [userId, postId]
        );

        return result;
    }

    static async findByUserAndPost(userId, postId) {
    const [rows] = await db.execute(
        `SELECT id
         FROM likes
         WHERE user_id = ?
         AND post_id = ?`,
        [userId, postId]
    );

    return rows[0];
    }

}

module.exports = Like;
