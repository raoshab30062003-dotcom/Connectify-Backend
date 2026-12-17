const LikeService = require("../Services/likeService");

class LikeController {

    static async likePost(req, res) {

        try {

            const { postId } = req.params;
            const userId = req.user;
  
            
            const data = await LikeService.likePost(
                userId,
                postId
            );

            res.status(201).json({
                message: "Post liked successfully",
                data:data
            });

        } catch (error) {

            res.status(400).json({
                message: error.message
            });

        }
    }


    static async unlikePost(req, res) {

        try {

            const { postId } = req.params;
            const userId = req.user;

            const data = await LikeService.unlikePost(
                userId,
                postId
            );

            res.status(200).json({
                message: "Post unliked successfully",
                data:data
            });

        } catch (error) {

            res.status(400).json({
                message: error.message
            });

        }
    }
}

module.exports = LikeController;