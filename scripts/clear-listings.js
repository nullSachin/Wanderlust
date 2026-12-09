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
const deleteUsers = process.argv.includes("--delete-users");
const keepArg = process.argv.find((a) => a.startsWith("--keep="));
const keep = keepArg
    ? keepArg.replace("--keep=", "").split(",").map((s) => s.trim().toLowerCase())
    : [];

(async () => {
    if (deleteUsers && keep.length === 0) {
        console.log("Refusing to run: --delete-users needs --keep=username1,username2 so your own account is safe.");
        process.exit(1);
    }

    await mongoose.connect(process.env.ATLASDB_URL);

    const listings = await Listing.find({});
    const reviewCount = await Review.countDocuments({});
    const users = await User.find({});
    const usersToDelete = deleteUsers
        ? users.filter((u) => !keep.includes(u.username.toLowerCase()))
        : [];

    console.log("Listings to delete:", listings.length);
    console.log("Reviews to delete:", reviewCount);
    console.log("Favourites will be cleared for all users.");
    if (deleteUsers) {
        console.log("\nUsers:");
        users.forEach((u) => {
            const gone = usersToDelete.some((d) => d._id.equals(u._id));
            console.log(" ", gone ? "DELETE" : "KEEP  ", u.username, "-", u.email);
        });
    }

    if (!confirm) {
        console.log("\nDry run only. Nothing was changed. Run again with --confirm to delete.");
        await mongoose.disconnect();
        return;
    }

    // Delete photos from Cloudinary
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

    if (usersToDelete.length) {
        await User.deleteMany({ _id: { $in: usersToDelete.map((u) => u._id) } });
    }

    console.log("\nDone.");
    await mongoose.disconnect();
})();