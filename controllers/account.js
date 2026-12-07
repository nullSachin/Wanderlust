const Listing = require("../models/listing");
const User = require("../models/user");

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