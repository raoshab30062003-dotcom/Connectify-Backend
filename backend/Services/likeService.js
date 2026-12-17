const Like = require("../model/Like");
const Post = require("../model/Post");
const NotificationService = require("./notificationService");
class LikeService {

static async likePost(userId, postId) {
    const post = await Post.findById(postId);

    if (!post) {
        throw new Error("Post not found");
    }

    const existingLike = await Like.findByUserAndPost(
        userId,
        postId
    );

    if (existingLike) {
        throw new Error("You already liked this post");
    }

    const result = await Like.create(
        userId,
        postId
    );

    if (Number(userId) !== Number(post.user_id)) {
    await NotificationService.createNotification(
        userId,
        post.user_id,
        "like",
        postId,
        null,
        "Someone liked your post"
    );
}

    return result;
}

    static async unlikePost(userId, postId) {

        const result = await Like.remove(
            userId,
            postId
        );

        if (result.affectedRows === 0) {
            throw new Error("You have not liked this post");
        }

        return result;
    }
}

module.exports = LikeService;