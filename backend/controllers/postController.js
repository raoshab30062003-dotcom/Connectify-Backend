const PostService = require("../Services/postService");

const path = require("path");

class PostController {

    // =====================================================
    // CREATE POST
    // Supports single + multiple images/videos
    // =====================================================

  static async createPost(req, res) {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                message: "At least one image or video is required"
            });
        }

        const userId = req.user;
        const { caption } = req.body;

        const result = await PostService.createPost(userId, req.files, caption);

        res.status(201).json({
            message: "Post created successfully",
            result
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


    // =====================================================
    // GET FEED
    // =====================================================

    static async getFeed(req, res) {

        try {

            const posts =
                await PostService.getFeed(
                    req.user
                );

            res.status(200).json({

                posts: posts || []

            });

        } catch (error) {

            res.status(500).json({

                message: error.message

            });
        }
    }


    // =====================================================
    // DELETE POST
    // =====================================================

    static async deletePost(req, res) {

        try {

            const { postId } = req.params;

            await PostService.deletePost(
                postId,
                req.user
            );

            res.status(200).json({

                message: "Post deleted successfully"

            });

        } catch (error) {

            res.status(400).json({

                message: error.message

            });
        }
    }


    // =====================================================
    // GET USER POSTS
    // =====================================================

    static async getUserPosts(req, res) {

        try {

            const { userId } = req.params;

            const posts =
                await PostService.getUserPosts(
                    userId
                );

            res.status(200).json({

                posts

            });

        } catch (error) {

            res.status(500).json({

                message: error.message

            });
        }
    }


    // =====================================================
    // GET EXPLORE POSTS
    // =====================================================

    static async getExplorePosts(req, res) {

        try {

            const posts =
                await PostService.getExplorePosts(
                    req.user
                );

            res.status(200).json({

                posts

            });

        } catch (error) {

            res.status(500).json({

                message: error.message

            });
        }
    }

}


module.exports = PostController;