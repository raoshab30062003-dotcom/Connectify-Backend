const multer = require("multer");
const path = require("path");
const fs = require("fs");

const imageExtensions = [
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".webp"
];

const videoExtensions = [
    ".mp4",
    ".mov",
    ".avi",
    ".mkv",
    ".webm"
];

const allowedExtensions = [
    ...imageExtensions,
    ...videoExtensions
];

// Ensure upload directories exist
const imageDir = path.join(
    process.cwd(),
    "uploads",
    "images"
);

const videoDir = path.join(
    process.cwd(),
    "uploads",
    "videos"
);

fs.mkdirSync(imageDir, {
    recursive: true
});

fs.mkdirSync(videoDir, {
    recursive: true
});

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        if (imageExtensions.includes(extension)) {

            cb(null, imageDir);

        } else if (videoExtensions.includes(extension)) {

            cb(null, videoDir);

        } else {

            cb(
                new Error(
                    "Only image and video files are allowed"
                )
            );
        }
    },

    filename: (req, file, cb) => {

        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        const filename =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            extension;

        cb(null, filename);
    }
});

const upload = multer({

    storage: storage,

    fileFilter: (req, file, cb) => {

        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        if (allowedExtensions.includes(extension)) {

            cb(null, true);

        } else {

            cb(
                new Error(
                    "Only image and video files are allowed"
                )
            );
        }
    }
});

// OLD functionality
// Use this when only ONE file is required
// upload.single("media")

// NEW functionality
// Maximum 10 images/videos
const uploadMultiple = upload.array(
    "media",
    10
);

// Preserve both exports
module.exports = upload;

module.exports.uploadMultiple = uploadMultiple;
