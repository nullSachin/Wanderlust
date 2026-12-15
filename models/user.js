const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    firstName: { type: String, trim: true, maxlength: 40 },
    lastName: { type: String, trim: true, maxlength: 40 },
    avatar: {
        url: String,
        filename: String,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    // Set when the user signs in with Google or Facebook
    googleId: { type: String, unique: true, sparse: true },
    facebookId: { type: String, unique: true, sparse: true },
    verificationTokenHash: String,
    verificationExpires: Date,
    verificationSentAt: Date,
    resetTokenHash: String,
    resetExpires: Date,
    resetSentAt: Date,
    favourites: [
        {
            type: Schema.Types.ObjectId,
            ref: "Listing",
        },
    ],
});

// The name shown on the site: full name if set, otherwise the username
userSchema.virtual("displayName").get(function () {
    const full = [this.firstName, this.lastName].filter(Boolean).join(" ").trim();
    return full || this.username;
});

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);