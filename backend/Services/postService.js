const Post = require("../model/Post");

const path = require("path");

class PostService {


    // =====================================================
    // CREATE POST
    // Supports SINGLE + MULTIPLE media
    // =====================================================

    static async createPost(
        userId,
        files,
        caption
    ) {

        if (!files || files.length === 0) {

            throw new Error(
                "Image or video is required"
            );
        }


        // =================================================
        // OLD SINGLE FILE BEHAVIOR
        // =================================================

        if (files.length === 1) {

            const file = files[0];

            const extension = path
                .extname(file.originalname)
                .toLowerCase();

            const imageExtensions = [
                ".jpg",
                ".jpeg",
                ".png",
                ".gif",
                ".webp"
            ];

            const mediaType =
                imageExtensions.includes(extension)
                    ? "image"
                    : "video";


            const mediaUrl =
                mediaType === "image"

                    ? `/uploads/images/${file.filename}`

                    : `/uploads/videos/${file.filename}`;


            // Keep the old posts table behavior
            return await Post.create(
                userId,
                mediaUrl,
                mediaType,
                caption
            );
        }


        // =================================================
        // NEW MULTIPLE MEDIA BEHAVIOR
        // =================================================

        // Create ONE post first
        const postId =
            await Post.createWithMedia(
                userId,
                caption
            );


        const imageExtensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".gif",
            ".webp"
        ];


        // Add every file to post_media
        for (
            let i = 0;
            i < files.length;
            i++
        ) {

            const file = files[i];

            const extension = path
                .extname(file.originalname)
                .toLowerCase();


            const mediaType =
                imageExtensions.includes(extension)
                    ? "image"
                    : "video";


            const mediaUrl =
                mediaType === "image"

                    ? `/uploads/images/${file.filename}`

                    : `/uploads/videos/${file.filename}`;


            await Post.addMediaToPost(

                postId,

                mediaUrl,

                mediaType,

                i

            );
        }


        return {

            postId,

            mediaCount: files.length

        };
    }


    // =====================================================
    // GET FEED
    // =====================================================

    static async getFeed(userId) {

        const posts =
            await Post.getFeed(userId);

        return posts;
    }


    // =====================================================
    // DELETE POST
    // =====================================================

    static async deletePost(postId, userId) {
    const post = await Post.findById(postId);

    if (!post) {
        throw new Error("Post not found");
    }

    if (post.user_id !== userId) {
        throw new Error("You are not allowed to delete this post");
    }

    // Multi-media files delete karne se pehle unki list le lo
    const mediaFiles = await Post.getMediaForPost(postId);

    const result = await Post.delete(postId, userId);

    if (result.affectedRows === 0) {
        throw new Error("Post could not be deleted");
    }

    const fs = require("fs");

    // Legacy single-media file (agar hai)
    if (post.media_url) {
        try {
            const filePath = path.join(process.cwd(), post.media_url.replace(/^\//, ""));
            await fs.promises.unlink(filePath);
        } catch (error) {
            console.log("Legacy media file could not be deleted:", error.message);
        }
    }

    // Naye multi-media files
    for (const media of mediaFiles) {
        try {
            const filePath = path.join(process.cwd(), media.media_url.replace(/^\//, ""));
            await fs.promises.unlink(filePath);
        } catch (error) {
            console.log("Media file could not be deleted:", error.message);
        }
    }

    return result;
}


    // =====================================================
    // GET USER POSTS
    // =====================================================

    static async getUserPosts(userId) {

        const posts =
            await Post.getUserPosts(
                userId
            );

        return posts;
    }


    // =====================================================
    // GET EXPLORE POSTS
    // =====================================================

    static async getExplorePosts(userId) {

        const posts =
            await Post.getExplorePosts(
                userId
            );

        return posts;
    }

}


module.exports = PostService;