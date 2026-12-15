const Listing = require("../models/listing");
const User = require("../models/user.js");
const cloudinary = require("cloudinary").v2;
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const { categories, storable, findBySlug } = require("../utils/categories.js");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({accessToken: mapToken});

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

// Trending = the listings with the most hearts plus reviews
const getTrending = async () => {
    const hearts = await User.aggregate([
        { $unwind: "$favourites" },
        { $group: { _id: "$favourites", count: { $sum: 1 } } },
    ]);
    const heartMap = new Map(hearts.map((h) => [h._id.toString(), h.count]));

    const all = await Listing.find({}).sort({ _id: -1 });
    return all
        .map((l) => ({
            listing: l,
            score: (heartMap.get(l._id.toString()) || 0) + l.reviews.length,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 12)
        .map((x) => x.listing);
};

module.exports.index = async (req, res) => {
    const active = findBySlug(req.query.category);

    // Listings the logged-in user has favourited
    let favouriteIds = [];
    if (req.user) {
        const user = await User.findById(req.user._id).select("favourites");
        favouriteIds = user.favourites.map((id) => id.toString());
    }

    // A category is chosen: show only its listings
    if (active) {
        const filtered = active.slug === "trending"
            ? await getTrending()
            : await Listing.find({ category: active.slug }).sort({ _id: -1 });

        return res.render("listings/index", {
            categories,
            active,
            filtered,
            allListings: [],
            destinations: [],
            popularSections: [],
            favouriteIds,
        });
    }

    const allListings = await Listing.find({}).sort({ _id: -1 });

    // "Destinations for you": one card per distinct location
    const seen = new Set();
    const destinations = [];
    for (const l of allListings) {
        if (l.location && !seen.has(l.location)) {
            seen.add(l.location);
            destinations.push(l);
        }
    }

    // "Popular homes in ...": the 2 countries with the most listings
    const byCountry = {};
    for (const l of allListings) {
        if (!l.country) continue;
        (byCountry[l.country] ||= []).push(l);
    }
    const popularSections = Object.entries(byCountry)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 2)
        .map(([country, listings]) => ({ country, listings: listings.slice(0, 12) }));

    res.render("listings/index", {
        categories,
        active: null,
        filtered: null,
        allListings,
        destinations: destinations.slice(0, 12),
        popularSections,
        favouriteIds,
    });
};

module.exports.toggleFavourite = async (req, res) => {
    const { id } = req.params;
    const user = await User.findById(req.user._id);
    const index = user.favourites.findIndex((f) => f.toString() === id);
    let favourited;
    if (index > -1) {
        user.favourites.splice(index, 1);
        favourited = false;
    } else {
        user.favourites.push(id);
        favourited = true;
    }
    await user.save();
    res.json({ favourited });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs", { categories: storable });
};

module.exports.showListing = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({path: "reviews",
         populate:{path: "author",
         },
        })
    .populate("owner");
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
    const files = req.files || [];
    if (files.length < 1) {
        req.flash("error", "Please add at least 1 image.");
        return res.redirect("/listings/new");
    }
    const images = files.map((f) => ({ url: f.path, filename: f.filename }));

    let response = await geocodingClient
    .forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
    })
    .send();

    if (!response.body.features.length) {
        await removeFromCloudinary(images);
        req.flash("error", "We could not find that location. Please check it and try again.");
        return res.redirect("/listings/new");
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.images = images;
    newListing.geometry = response.body.features[0].geometry;

    await newListing.save();

    req.flash("success", "New Listing Created!");
    return res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/edit.ejs", { listing, categories: storable });
};

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const { deleteImages = [], ...fields } = req.body.listing;
    const newImages = (req.files || []).map((f) => ({ url: f.path, filename: f.filename }));

    const listing = await Listing.findById(id);
    if (!listing) {
        await removeFromCloudinary(newImages);
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    // Work out which photos stay, which go, and which are new
    const removeNames = [].concat(deleteImages);
    const current = listing.photos.map((p) => ({ url: p.url, filename: p.filename }));
    const kept = current.filter((p) => !removeNames.includes(p.filename));
    const removed = current.filter((p) => removeNames.includes(p.filename));
    const finalImages = [...kept, ...newImages];

    // The server enforces the 1 to 5 rule even if the browser check is bypassed
    if (finalImages.length < 1 || finalImages.length > 5) {
        await removeFromCloudinary(newImages);
        req.flash(
            "error",
            finalImages.length < 1
                ? "A listing needs at least 1 image."
                : "A listing can have a maximum of 5 images."
        );
        return res.redirect(`/listings/${id}/edit`);
    }

    listing.set(fields);

    // Find the new map position for the edited location
    let response = await geocodingClient
        .forwardGeocode({
            query: fields.location,
            limit: 1,
        })
        .send();
    if (response.body.features.length > 0) {
        listing.geometry = response.body.features[0].geometry;
    }

    listing.images = finalImages;
    listing.set("image", undefined); // old single image is now part of the list

    await listing.save();
    await removeFromCloudinary(removed);

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    if (deletedListing) {
        await removeFromCloudinary(deletedListing.photos);
        // Remove the deleted listing from everyone's favourites
        await User.updateMany({ favourites: id }, { $pull: { favourites: id } });
    }
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};

module.exports.search = async (req, res) => {
    const q = (req.query.q || "").replace(/,/g, " ").trim().slice(0, 80);
    if (!q) return res.redirect("/listings");

    // Every word must match the title, the location or the country
    const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const terms = q.split(/\s+/).filter(Boolean).slice(0, 5);
    const conditions = terms.map((term) => {
        const re = new RegExp(escape(term), "i");
        return { $or: [{ title: re }, { location: re }, { country: re }] };
    });
    const results = await Listing.find({ $and: conditions }).sort({ _id: -1 });

    let favouriteIds = [];
    if (req.user) {
        const user = await User.findById(req.user._id).select("favourites");
        favouriteIds = user.favourites.map((id) => id.toString());
    }

    res.render("listings/search", { q, results, favouriteIds });
};