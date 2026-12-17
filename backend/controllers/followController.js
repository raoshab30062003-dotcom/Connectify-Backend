const FollowService = require("../Services/followService");

class FollowController {

    // Follow user
  static async follow(req, res) {
    try {
        const { userId } = req.params;

        console.log("🔥 FOLLOW DEBUG:", {
            reqUser: req.user,
            reqUserType: typeof req.user,
            targetUser: userId,
            targetUserNumber: Number(userId)
        });

        await FollowService.follow(
            req.user,
            Number(userId)
        );

        res.status(201).json({
            message: "User followed successfully"
        });

    } catch (error) {
        console.error("FOLLOW ERROR:", error);

        res.status(400).json({
            message: error.message
        });
    }
}


    // Unfollow user
    static async unfollow(req, res) {
        try {
            const { userId } = req.params;

            await FollowService.unfollow(
                req.user,
                Number(userId)
            );

            res.status(200).json({
                message: "User unfollowed successfully"
            });

        } catch (error) {
            res.status(400).json({
                message: error.message
            });
        }
    }


    // Get follow status
    static async getFollowStatus(req, res) {
        try {
            const { userId } = req.params;

            const data = await FollowService.getFollowStatus(
                req.user,
                Number(userId)
            );

            res.status(200).json({
                data
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }


    // Get followers count
    static async getFollowersCount(req, res) {
        try {
            const { userId } = req.params;

            const count = await FollowService.getFollowersCount(
                Number(userId)
            );

            res.status(200).json({
                followers: count
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }


    // Get following count
    static async getFollowingCount(req, res) {
    try {
        const { userId } = req.params;

        const count = await FollowService.getFollowingCount(
            Number(userId)
        );

        console.log("FOLLOWING DEBUG:", {
            userId,
            numberUserId: Number(userId),
            count
        });

        res.status(200).json({
            following: count
        });

    } catch (error) {
        console.error("FOLLOWING COUNT ERROR:", error);

        res.status(500).json({
            message: error.message
        });
    }
    }

}

module.exports = FollowController;