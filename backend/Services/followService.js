const Follow = require("../model/Follow");
const NotificationService = require("./notificationService");

class FollowService {

    // Follow user
   static async follow(followerId, followingId) {

    if (followerId === followingId) {
        throw new Error("You cannot follow yourself");
    }

    const alreadyFollowing = await Follow.isFollowing(
        followerId,
        followingId
    );

    if (alreadyFollowing) {
        throw new Error("You are already following this user");
    }

    const result = await Follow.follow(
        followerId,
        followingId
    );

    // Create notification for the person being followed
    await NotificationService.createNotification(
        followerId,          // sender
        followingId,         // receiver
        "follow",            // type
        null,                // postId
        null,                // requestId
        "started following you"
    );

    return result;
   }


    // Unfollow user
    static async unfollow(followerId, followingId) {

        const isFollowing = await Follow.isFollowing(
            followerId,
            followingId
        );

        if (!isFollowing) {
            throw new Error("You are not following this user");
        }

        const result = await Follow.unfollow(
            followerId,
            followingId
        );

        return result;
    }


    // Check follow status
    static async getFollowStatus(
        followerId,
        followingId
    ) {

        const isFollowing = await Follow.isFollowing(
            followerId,
            followingId
        );

        return {
            isFollowing
        };
    }


    // Get followers count
    static async getFollowersCount(userId) {

        return await Follow.getFollowersCount(userId);
    }


    // Get following count
    static async getFollowingCount(userId) {

        return await Follow.getFollowingCount(userId);
    }

    static async areMutualFollowers(userA, userB) {
    const [rows] = await db.execute(
        `SELECT follower_id, following_id
         FROM follows
         WHERE
             (follower_id = ? AND following_id = ?)
             OR
             (follower_id = ? AND following_id = ?)`,
        [
            userA,
            userB,
            userB,
            userA
        ]
    );

    return rows.length === 2;
}

}

module.exports = FollowService;