const Comment = require("../model/Comment");
const Post = require("../model/Post");
const NotificationService = require("./notificationService");

class CommentService {

    static async createComment(
        userId,
        postId,
        comment,
        parentCommentId = null
    ) {

        // Comment validation
        if (!comment || comment.trim() === "") {
            throw new Error("Comment cannot be empty");
        }

        // Check post exists
        const post = await Post.findById(postId);

        if (!post) {
            throw new Error("Post not found");
        }

        // If this is a reply, check parent comment
        if (parentCommentId !== null) {

            const parentComment =
                await Comment.findById(parentCommentId);

            if (!parentComment) {
                throw new Error(
                    "Parent comment not found"
                );
            }

            // Make sure parent comment belongs
            // to the same post
            if (
                Number(parentComment.post_id) !==
                Number(postId)
            ) {
                throw new Error(
                    "You cannot reply to this comment"
                );
            }
        }

        // Create comment/reply
        const result = await Comment.create(
            userId,
            postId,
            comment.trim(),
            parentCommentId
        );

        // Don't notify yourself
        if (
            Number(userId) !==
            Number(post.user_id)
        ) {

            await NotificationService.createNotification(
                userId,
                post.user_id,
                "comment",
                postId,
                null,
                "Someone commented on your post"
            );
        }

        return result;
    }


    static async getComments(postId) {

        // Check post exists
        const post =
            await Post.findById(postId);

        if (!post) {
            throw new Error("Post not found");
        }

        const comments =
            await Comment.getByPostId(postId);

        return comments;
    }


    static async deleteComment(
        commentId,
        userId
    ) {

        const comment =
            await Comment.findById(commentId);

        if (!comment) {
            throw new Error(
                "Comment not found"
            );
        }

        if (
            Number(comment.user_id) !==
            Number(userId)
        ) {
            throw new Error(
                "You are not allowed to delete this comment"
            );
        }

        const result =
            await Comment.delete(
                commentId,
                userId
            );

        if (result.affectedRows === 0) {
            throw new Error(
                "Comment could not be deleted"
            );
        }

        return result;
    }

}

module.exports = CommentService;