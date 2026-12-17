const db = require("../config/db");

class Comment {

    // Create comment or reply
    static async create(
        userId,
        postId,
        comment,
        parentCommentId = null
    ) {

        const [result] = await db.execute(
            `INSERT INTO comments
             (user_id, post_id, comment, parent_comment_id)
             VALUES (?, ?, ?, ?)`,
            [
                userId,
                postId,
                comment,
                parentCommentId
            ]
        );

        return result;
    }


    // Get all comments and replies for a post
    static async getByPostId(postId) {

        const [rows] = await db.execute(
            `SELECT
                c.id,
                c.user_id,
                u.name,
                u.profile_image,
                c.post_id,
                c.comment,
                c.parent_comment_id,
                c.created_at
             
             FROM comments c

             JOIN users u
                ON c.user_id = u.id

             WHERE c.post_id = ?

             ORDER BY c.created_at ASC`,
            [postId]
        );

        return rows;
    }


    // Find comment by ID
    static async findById(commentId) {

        const [rows] = await db.execute(
            `SELECT
                id,
                user_id,
                post_id,
                comment,
                parent_comment_id
             
             FROM comments

             WHERE id = ?`,
            [commentId]
        );

        return rows[0];
    }


    // Delete comment
    static async delete(
        commentId,
        userId
    ) {

        const [result] = await db.execute(
            `DELETE FROM comments
             WHERE id = ?
             AND user_id = ?`,
            [
                commentId,
                userId
            ]
        );

        return result;
    }

}

module.exports = Comment;