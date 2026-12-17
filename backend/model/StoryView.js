const db = require("../config/db");

class StoryView {

    // Add a view
    static async addView(storyId, viewerId) {
 console.log("ADDING STORY VIEW");
    console.log("storyId:", storyId);
    console.log("viewerId:", viewerId);

        const [result] = await db.execute(
            `INSERT INTO story_views
            (story_id, viewer_id)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE
            viewed_at = CURRENT_TIMESTAMP`,
            [
                storyId,
                viewerId
            ]
        );

        return result;
    }

    // Get all viewers of a story
    static async getViewers(storyId) {
        const [rows] = await db.execute(
            `SELECT
                users.id,
                users.name,
                users.profile_image,
                story_views.viewed_at
             FROM story_views
             JOIN users
                ON story_views.viewer_id = users.id
             WHERE story_views.story_id = ?
             ORDER BY story_views.viewed_at DESC`,
            [storyId]
        );

        return rows;
    }
}

module.exports = StoryView;