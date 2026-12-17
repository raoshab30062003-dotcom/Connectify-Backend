const StoryService = require("../Services/storyService");

class StoryController {

    // Create Story
   static async createStory(req, res) {
    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Image or video is required"
            });
        }

        const mediaUrl = `/uploads/${req.file.destination.split("/").pop()}/${req.file.filename}`;

        const mediaType = req.file.mimetype.startsWith("image/")
            ? "image"
            : "video";

        const data = await StoryService.createStory(
            req.user,
            mediaUrl,
            mediaType
        );

        res.status(201).json({
            message: "Story created successfully",
            data
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });
    }
}


    // Get Stories
    static async getStories(req, res) {
        try {

            const data = await StoryService.getStories(req.user);

            res.status(200).json({
                data:data
            });

        } catch (error) {

            res.status(500).json({
                message: error.message
            });
        }
    }


    // View Story
    static async viewStory(req, res) {
        try {

            const { storyId } = req.params;

               console.log("STORY ID:", storyId);
               console.log("REQ.USER:", req.user);

            const data = await StoryService.viewStory(
                storyId,
                req.user
            );

            res.status(200).json({
                message: "Story viewed successfully",
                data:data
            });

        } catch (error) {

            res.status(400).json({
                message: error.message
            });
        }
    }


    // Get Story Viewers
    static async getStoryViewers(req, res) {
        try {

            const { storyId } = req.params;

            const data = await StoryService.getStoryViewers(
                storyId,
                req.user
            );

            res.status(200).json({
                data:data
            });

        } catch (error) {

            res.status(403).json({
                message: error.message
            });
        }
    }

    static async deleteStory(req, res) {
    try {
        const { storyId } = req.params;

        const data = await StoryService.deleteStory(
            storyId,
            req.user
        );

        res.status(200).json({
            message: "Story deleted successfully",
            data
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
}

}

module.exports = StoryController;
