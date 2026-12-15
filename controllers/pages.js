const Listing = require("../models/listing");
const User = require("../models/user");
const { categories } = require("../utils/categories.js");
const helpGroups = require("../utils/helpTopics.js");

module.exports.experiences = async (req, res) => {
    const listings = await Listing.find({}).populate("reviews").sort({ _id: -1 });

    // Listings the logged-in user has favourited (for the hearts)
    let favouriteIds = [];
    if (req.user) {
        const user = await User.findById(req.user._id).select("favourites");
        favouriteIds = user.favourites.map((id) => id.toString());
    }

    // How many travelers saved each listing
    const hearts = await User.aggregate([
        { $unwind: "$favourites" },
        { $group: { _id: "$favourites", count: { $sum: 1 } } },
    ]);
    const heartMap = new Map(hearts.map((h) => [h._id.toString(), h.count]));
    const heartsOf = (l) => heartMap.get(l._id.toString()) || 0;

    // Trending = most hearts plus reviews
    const trending = [...listings]
        .sort((a, b) => (heartsOf(b) + b.reviews.length) - (heartsOf(a) + a.reviews.length))
        .slice(0, 12);

    // One card per category
    const categoryCards = categories.map((c) => {
        const list = c.auto ? trending : listings.filter((l) => l.category === c.slug);
        return {
            slug: c.slug,
            name: c.name,
            icon: c.icon,
            blurb: c.blurb,
            count: c.auto ? null : list.length,
            cover: list.length ? list[0].card : "",
        };
    });

    // Collections
    const average = (l) => l.reviews.reduce((sum, r) => sum + r.rating, 0) / l.reviews.length;

    const mostLoved = listings
        .filter((l) => heartsOf(l) > 0)
        .sort((a, b) => heartsOf(b) - heartsOf(a))
        .slice(0, 5);

    const topRated = listings
        .filter((l) => l.reviews.length > 0)
        .sort((a, b) => average(b) - average(a) || b.reviews.length - a.reviews.length)
        .slice(0, 5);

    const newest = listings.slice(0, 5);

    const collections = [
        { title: "Most loved", subtitle: "Saved by the most travelers", listings: mostLoved },
        { title: "Top rated", subtitle: "The best reviews from guests", listings: topRated },
        { title: "Newly added", subtitle: "Fresh on WanderLust", listings: newest },
    ].filter((c) => c.listings.length);

    res.render("experiences/index", { categoryCards, collections, favouriteIds });
};

module.exports.help = (req, res) => {
    res.render("help/index", { groups: helpGroups });
};

module.exports.safety = (req, res) => {
    res.render("pages/safety");
};

module.exports.cancellation = (req, res) => {
    res.render("pages/cancellation");
};

module.exports.contact = (req, res) => {
    res.render("pages/contact", { supportEmail: "wanderlust.support@gmail.com" });
};

module.exports.about = (req, res) => {
    res.render("pages/about");
};

module.exports.howItWorks = (req, res) => {
    res.render("pages/how-it-works");
};

module.exports.sitemap = (req, res) => {
    res.render("pages/sitemap", { categories });
};

module.exports.privacy = (req, res) => {
    res.render("pages/privacy");
};

module.exports.terms = (req, res) => {
    res.render("pages/terms");
};