const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

// Listing photos
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "wanderlust_DEV",
        allowed_formats: ["png", "jpg", "jpeg", "webp", "avif", "gif"],
    },
});

// Profile photos: cropped to a 256 px square, centred on the face
const avatarStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "wanderlust_avatars",
        allowed_formats: ["png", "jpg", "jpeg", "webp"],
        transformation: [{ width: 256, height: 256, crop: "fill", gravity: "face" }],
    },
});

module.exports = { cloudinary, storage, avatarStorage };