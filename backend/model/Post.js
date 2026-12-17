const db = require("../config/db");

class Post {

    static async create(
        userId,
        mediaUrl,
        mediaType,
        caption
    ) {

        const [result] = await db.execute(
            `INSERT INTO posts
            (user_id, media_url, media_type, caption)
            VALUES (?, ?, ?, ?)`,
            [
                userId,
                mediaUrl,
                mediaType,
                caption
            ]
        );

        return result;
    }

static async getFeed(userId) {
    const [rows] = await db.execute(
        `SELECT
            p.id, p.user_id, u.name, u.profile_image,
            p.media_url, p.media_type, p.caption, p.created_at,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
            EXISTS (
                SELECT 1 FROM likes l2
                WHERE l2.post_id = p.id AND l2.user_id = ?
            ) AS is_liked,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
         FROM posts p
         JOIN users u ON p.user_id = u.id
         WHERE p.user_id = ?
            OR p.user_id IN (
                SELECT CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END
                FROM friend_requests
                WHERE (sender_id = ? OR receiver_id = ?) AND status = 'accepted'
            )
            OR p.user_id IN (
                SELECT following_id FROM follows WHERE follower_id = ?
            )
         ORDER BY p.created_at DESC`,
        [userId, userId, userId, userId, userId, userId]
    );

    // 👇 Naya part — media array attach karo
    const postIds = rows.map((p) => p.id);
    const allMedia = await Post.getMediaForPosts(postIds);

    return rows.map((post) => ({
        ...post,
        media: allMedia.filter((m) => m.post_id === post.id),
    }));
}
   
   static async findById(postId) {
    const [rows] = await db.execute(
        `SELECT user_id, media_url
         FROM posts
         WHERE id = ?`,
        [postId]
    );

    return rows[0];
   }

    // static async getFeedPosts(userId) {

    // const [rows] = await db.execute(
    //     `SELECT
    //         p.id,
    //         p.user_id,
    //         p.media_url,
    //         p.media_type,
    //         p.caption,
    //         p.created_at,

    //         u.name,
    //         u.profile_image

    //      FROM posts p

    //      JOIN users u
    //         ON p.user_id = u.id

    //      WHERE
    //         p.user_id = ?

    //         OR p.user_id IN (

    //             SELECT
    //                 CASE
    //                     WHEN fr.sender_id = ? THEN fr.receiver_id
    //                     ELSE fr.sender_id
    //                 END

    //             FROM friend_requests fr

    //             WHERE
    //                 (
    //                     fr.sender_id = ?
    //                     OR fr.receiver_id = ?
    //                 )

    //                 AND fr.status = 'accepted'
    //         )

    //      ORDER BY p.created_at DESC`,
    //     [
    //         userId,
    //         userId,
    //         userId,
    //         userId
    //     ]
    // );

    // return rows;
    // }

   static async delete(postId, userId) {
    const [result] = await db.execute(
        `DELETE FROM posts
         WHERE id = ?
         AND user_id = ?`,
        [postId, userId]
    );

    return result;
   } 
    
  static async getUserPosts(userId) {
    const [rows] = await db.execute(
        `SELECT
            p.id, p.user_id, u.name, u.profile_image,
            p.media_url, p.media_type, p.caption, p.created_at,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
         FROM posts p
         JOIN users u ON p.user_id = u.id
         WHERE p.user_id = ?
         ORDER BY p.created_at DESC`,
        [userId]
    );

    const postIds = rows.map((p) => p.id);
    const allMedia = await Post.getMediaForPosts(postIds);

    return rows.map((post) => ({
        ...post,
        media: allMedia.filter((m) => m.post_id === post.id),
    }));
}
   
static async getExplorePosts(userId) {
    const [rows] = await db.execute(
        `SELECT
            p.id, p.user_id, u.name, u.profile_image,
            p.media_url, p.media_type, p.caption, p.created_at,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
            EXISTS (
                SELECT 1 FROM likes l2
                WHERE l2.post_id = p.id AND l2.user_id = ?
            ) AS is_liked,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
         FROM posts p
         JOIN users u ON p.user_id = u.id
         ORDER BY p.created_at DESC`,
        [userId]
    );

    const postIds = rows.map((p) => p.id);
    const allMedia = await Post.getMediaForPosts(postIds);

    return rows.map((post) => ({
        ...post,
        media: allMedia.filter((m) => m.post_id === post.id),
    }));
}

static async createWithMedia(userId, caption) {
    const [result] = await db.execute(
        `INSERT INTO posts (user_id, caption, media_url, media_type)
         VALUES (?, ?, '', 'image')`,  // legacy columns ko placeholder de rahe hain
        [userId, caption]
    );
    return result.insertId;
}

static async addMediaToPost(postId, mediaUrl, mediaType, position) {
    const [result] = await db.execute(
        `INSERT INTO post_media (post_id, media_url, media_type, position)
         VALUES (?, ?, ?, ?)`,
        [postId, mediaUrl, mediaType, position]
    );
    return result;
}

static async getMediaForPost(postId) {
    const [rows] = await db.execute(
        `SELECT id, media_url, media_type, position
         FROM post_media
         WHERE post_id = ?
         ORDER BY position ASC`,
        [postId]
    );
    return rows;
}

static async getMediaForPosts(postIds) {
    if (postIds.length === 0) return [];
    const placeholders = postIds.map(() => '?').join(',');
    const [rows] = await db.execute(
        `SELECT post_id, id, media_url, media_type, position
         FROM post_media
         WHERE post_id IN (${placeholders})
         ORDER BY position ASC`,
        postIds
    );
    return rows;
}
}

module.exports = Post;