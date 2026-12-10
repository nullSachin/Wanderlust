const Listing = require("../models/listing");
const Review = require("../models/review");
const User = require("../models/user");
const cloudinary = require("cloudinary").v2;
const { profileSchema } = require("../schema.js");
const { sendVerificationEmail } = require("../utils/verification.js");

// Deletes images from Cloudinary (a failure here never blocks the request)
const removeFromCloudinary = async (images) => {
    await Promise.all(
        images
            .filter((img) => img.filename)
            .map((img) =>
                cloudinary.uploader.destroy(img.filename).catch((e) =>
                    console.error("Cloudinary delete failed:", e.message)
                )
            )
    );
};

// Listings created by the logged-in user
module.exports.myListings = async (req, res) => {
    const listings = await Listing.find({ owner: req.user._id }).sort({ _id: -1 });

    const user = await User.findById(req.user._id).select("favourites");
    const favouriteIds = user.favourites.map((id) => id.toString());

    res.render("account/mylistings", { listings, favouriteIds });
};

// Listings the logged-in user has saved with the heart
module.exports.favourites = async (req, res) => {
    const user = await User.findById(req.user._id).populate("favourites");
    const listings = user.favourites;
    const favouriteIds = listings.map((l) => l._id.toString());

    res.render("account/favourites", { listings, favouriteIds });
};

// ===== Edit profile =====

module.exports.renderProfile = async (req, res) => {
    const user = await User.findById(req.user._id).select("+hash");
    const listingCount = await Listing.countDocuments({ owner: user._id });

    res.render("users/profile", {
        profileUser: user,
        hasPassword: Boolean(user.hash),
        listingCount,
    });
};

module.exports.updateProfile = async (req, res) => {
    const newAvatar = req.file ? { url: req.file.path, filename: req.file.filename } : null;

    const { error, value } = profileSchema.validate({
        firstName: req.body.firstName,
        lastName: req.body.lastName,
    });
    if (error) {
        if (newAvatar) await removeFromCloudinary([newAvatar]);
        req.flash("error", error.details[0].message);
        return res.redirect("/profile");
    }

    const user = await User.findById(req.user._id);
    user.firstName = value.firstName || undefined;
    user.lastName = value.lastName || undefined;

    const removing = req.body.removeAvatar === "1";
    const oldAvatar = user.avatar && user.avatar.filename ? { filename: user.avatar.filename } : null;

    if (newAvatar) {
        user.avatar = newAvatar;
    } else if (removing) {
        user.set("avatar", undefined);
    }

    await user.save();

    // Delete the old photo only after the new data is saved
    if (oldAvatar && (newAvatar || removing)) {
        await removeFromCloudinary([oldAvatar]);
    }

    req.flash("success", "Profile updated!");
    res.redirect("/profile");
};

module.exports.sendVerification = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user.isVerified) {
        req.flash("success", "Your email is already verified.");
        return res.redirect("/profile");
    }

    const waited = Date.now() - (user.verificationSentAt || 0);
    if (waited < 60 * 1000) {
        req.flash("error", "We just sent a link. Please wait a minute before asking for another one.");
        return res.redirect("/profile");
    }

    try {
        await sendVerificationEmail(user);
        req.flash("success", `We sent a verification link to ${user.email}. Check your inbox and your spam folder.`);
    } catch (e) {
        console.error("Verification email failed:", e.message);
        req.flash("error", "We could not send the email right now. Please try again in a moment.");
    }
    res.redirect("/profile");
};

module.exports.deleteAccount = async (req, res, next) => {
    const user = await User.findById(req.user._id).select("+hash");
    const { confirmUsername = "", password = "" } = req.body;

    if (confirmUsername.trim().toLowerCase() !== user.username.toLowerCase()) {
        req.flash("error", "The username you typed does not match. Your account was not deleted.");
        return res.redirect("/profile");
    }

    // Accounts with a password must type it. (Accounts without one, like future Google accounts, skip this.)
    if (user.hash) {
        const result = await user.authenticate(password);
        if (!result.user) {
            req.flash("error", "The password is not correct. Your account was not deleted.");
            return res.redirect("/profile");
        }
    }

    const listings = await Listing.find({ owner: user._id });
    const listingIds = listings.map((l) => l._id);
    const reviewIdsOnListings = listings.flatMap((l) => l.reviews);
    const authoredIds = (await Review.find({ author: user._id }).select("_id")).map((r) => r._id);

    for (const l of listings) {
        await removeFromCloudinary(l.photos);
    }

    await Review.deleteMany({ $or: [{ _id: { $in: reviewIdsOnListings } }, { author: user._id }] });
    if (authoredIds.length) {
        await Listing.updateMany({}, { $pull: { reviews: { $in: authoredIds } } });
    }
    await Listing.deleteMany({ _id: { $in: listingIds } });
    await User.updateMany({}, { $pull: { favourites: { $in: listingIds } } });

    if (user.avatar && user.avatar.filename) {
        await removeFromCloudinary([user.avatar]);
    }
    await User.findByIdAndDelete(user._id);

    req.logout((err) => {
        if (err) return next(err);
        req.flash("success", "Your account has been deleted. We are sorry to see you go.");
        res.redirect("/listings");
    });
};