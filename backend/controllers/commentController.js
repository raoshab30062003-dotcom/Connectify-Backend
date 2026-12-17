const CommentService = require("../Services/commentService");

class CommentController {

    static async createComment(req, res) {

        try {

            const { postId } = req.params;

            const {
                comment,
                parentCommentId
            } = req.body;

            const userId = req.user;

            const data =
                await CommentService.createComment(
                    userId,
                    postId,
                    comment,
                    parentCommentId ?? null
                );

            res.status(201).json({

                message: "Comment added successfully",

                data: data

            });

        } catch (error) {

            console.error(
                "CREATE COMMENT ERROR:",
                error
            );

            res.status(400).json({

                message: error.message

            });
        }
    }


    static async getComments(req, res) {

        try {

            const { postId } = req.params;

            const data =
                await CommentService.getComments(
                    postId
                );

            res.status(200).json({

                data: data

            });

        } catch (error) {

            res.status(500).json({

                message: error.message

            });
        }
    }


    static async deleteComment(req, res) {

        try {

            const { commentId } = req.params;

            const userId = req.user;

            const data =
                await CommentService.deleteComment(
                    commentId,
                    userId
                );

            res.status(200).json({

                message: "Comment deleted successfully",

                data: data

            });

        } catch (error) {

            res.status(400).json({

                message: error.message

            });
        }
    }

}

module.exports = CommentController;