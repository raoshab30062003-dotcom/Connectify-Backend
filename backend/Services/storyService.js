const Follow = require("../model/Follow");
const Story = require("../model/Story");
const FriendRequest = require("../model/FriendRequest");
const StoryView = require("../model/StoryView");

class StoryService {

    // Create Story
    static async createStory(
        userId,
        mediaUrl,
        mediaType
    ) {

        if (!mediaUrl) {
            throw new Error("Media is required");
        }

        if (!["image", "video"].includes(mediaType)) {
            throw new Error("Invalid media type");
        }

        // Story will expire after 24 hours
        const expiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );

        const result = await Story.create(
            userId,
            mediaUrl,
            mediaType,
            expiresAt
        );

        return {
            id: result.insertId,
            userId,
            mediaUrl,
            mediaType,
            expiresAt
        };
    }


    // Get Active Stories
 static async getStories(userId) {

    const stories = await Story.getStoriesForUser(userId);

    return stories;
}


    // View Story

static async viewStory(storyId, viewerId) {
    const story = await Story.findById(storyId);

    if (!story) {
        throw new Error("Story not found");
    }

    if (new Date(story.expires_at) <= new Date()) {
        throw new Error("Story has expired");
    }

    if (Number(story.user_id) === Number(viewerId)) {
        return story;
    }

    // Check friendship OR follow relationship
    const relationship = await FriendRequest.findActiveRelationship(
        Number(viewerId),
        Number(story.user_id)
    );

    const isFriend = relationship && relationship.status.toLowerCase() === "accepted";
    const isFollowing = await Follow.isFollowing(Number(viewerId), Number(story.user_id));

    if (!isFriend && !isFollowing) {
        throw new Error("You can only view stories of your friends or people you follow");
    }

    await StoryView.addView(Number(storyId), Number(viewerId));

    return story;
}


    // Get Story Viewers
    static async getStoryViewers(
        storyId,
        userId
    ) {

        const story = await Story.findById(storyId);

        if (!story) {
            throw new Error("Story not found");
        }

        // Only story owner can see viewers
        if (story.user_id !== userId) {
            throw new Error(
                "You are not allowed to see story viewers"
            );
        }

        const viewers = await StoryView.getViewers(
            storyId
        );

        return viewers;
    }

    static async deleteStory(storyId, userId) {
    const result = await Story.delete(storyId, userId);

    if (result.affectedRows === 0) {
        throw new Error(
            "Story not found or you are not allowed to delete it"
        );
    }

    return result;
}
}

module.exports = StoryService;