const db = require("../config/db");

class Follow {



    // Follow a user
    static async follow(followerId, followingId) {

        const [result] = await db.execute(
            `INSERT INTO follows
            (follower_id, following_id)
            VALUES (?, ?)`,
            [
                followerId,
                followingId
            ]
        );

        return result;
    }


    // Unfollow a user
    static async unfollow(followerId, followingId) {

        const [result] = await db.execute(
            `DELETE FROM follows
             WHERE follower_id = ?
             AND following_id = ?`,
            [
                followerId,
                followingId
            ]
        );

        return result;
    }


    // Check follow status
    static async isFollowing(followerId, followingId) {

        const [rows] = await db.execute(
            `SELECT id
             FROM follows
             WHERE follower_id = ?
             AND following_id = ?`,
            [
                followerId,
                followingId
            ]
        );

        return rows.length > 0;
    }


    // Get followers count
    static async getFollowersCount(userId) {

        const [rows] = await db.execute(
            `SELECT COUNT(*) AS count
             FROM follows
             WHERE following_id = ?`,
            [userId]
        );

        return rows[0].count;
    }


    // Get following count
    static async getFollowingCount(userId) {

        const [rows] = await db.execute(
            `SELECT COUNT(*) AS count
             FROM follows
             WHERE follower_id = ?`,
            [userId]
        );

        return rows[0].count;
    }

    static async areMutualFollowers(userA, userB) {
    const [rows] = await db.execute(
        `SELECT
            EXISTS(
                SELECT 1
                FROM follows
                WHERE follower_id = ?
                AND following_id = ?
            ) AS follows_a_to_b,

            EXISTS(
                SELECT 1
                FROM follows
                WHERE follower_id = ?
                AND following_id = ?
            ) AS follows_b_to_a`,
        [userA, userB, userB, userA]
    );

    return Boolean(
        rows[0].follows_a_to_b &&
        rows[0].follows_b_to_a
    );
}

}

module.exports = Follow;