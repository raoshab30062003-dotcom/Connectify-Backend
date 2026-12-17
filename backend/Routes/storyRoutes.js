const express = require("express");
const StoryController = require("../controllers/storyController");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");

// Create Story
router.post(
    "/",
    authMiddleware,
    upload.single("media"),
    StoryController.createStory
);


// Get Active Stories
router.get(
    "/",
    authMiddleware,
    StoryController.getStories
);


// View Story
router.post(
    "/:storyId/view",
    authMiddleware,
    StoryController.viewStory
);


// Get Story Viewers
router.get(
    "/:storyId/viewers",
    authMiddleware,
    StoryController.getStoryViewers
);


router.delete(
    "/:storyId",
    authMiddleware,
    StoryController.deleteStory
);

module.exports = router;