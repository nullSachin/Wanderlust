require("dotenv").config();
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const User = require("../models/user.js");

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

const confirm = process.argv.includes("--confirm");

(async () => {
    await mongoose.connect(process.env.ATLASDB_URL);

    const listings = await Listing.find({});
    const reviewCount = await Review.countDocuments({});

    console.log("Database:", mongoose.connection.name);
    console.log("Listings to delete:", listings.length);
    console.log("Reviews to delete:", reviewCount);
    console.log("All accounts stay. Everyone's favourites are cleared.");

    if (!confirm) {
        console.log("\nPreview only. Nothing was changed. Run again with --confirm to delete.");
        await mongoose.disconnect();
        return;
    }

    // Delete the photos from Cloudinary
    for (const l of listings) {
        for (const p of l.photos) {
            if (p.filename) {
                await cloudinary.uploader.destroy(p.filename).catch((e) =>
                    console.error("Cloudinary delete failed:", p.filename, e.message)
                );
            }
        }
    }

    await Review.deleteMany({});
    await Listing.deleteMany({});
    await User.updateMany({}, { $set: { favourites: [] } });

    console.log("\nDone. All listings are deleted.");
    await mongoose.disconnect();
})();