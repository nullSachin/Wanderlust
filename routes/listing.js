const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner, isVerifiedUser, validateListing} = require("../middleware.js")
const listingController = require("../controllers/listings.js");
const multer = require('multer');
const {storage} = require("../cloudConfig.js");

const MAX_IMAGES = 5;

const upload = multer({
    storage,
    limits: { files: MAX_IMAGES, fileSize: 5 * 1024 * 1024 }, // 5 images, 5 MB each
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) return cb(null, true);
        cb(new ExpressError(400, "Only image files are allowed."));
    },
});

// Runs the upload and turns upload errors into a friendly message
const uploadImages = (req, res, next) => {
    upload.array("images", MAX_IMAGES)(req, res, (err) => {
        if (!err) return next();

        let message = err.message || "Image upload failed.";
        if (err.code === "LIMIT_UNEXPECTED_FILE" || err.code === "LIMIT_FILE_COUNT") {
            message = `You can upload a maximum of ${MAX_IMAGES} images.`;
        }
        if (err.code === "LIMIT_FILE_SIZE") {
            message = "Each image must be 5 MB or smaller.";
        }
        req.flash("error", message);
        res.redirect(req.params.id ? `/listings/${req.params.id}/edit` : "/listings/new");
    });
};

router
    .route("/")
        .get(wrapAsync(listingController.index))
        .post(
            isLoggedIn,
            isVerifiedUser,
            uploadImages,
            validateListing,
            wrapAsync(listingController.createListing));

router.get("/search", wrapAsync(listingController.search));


// New Route
router.get("/new", isLoggedIn, isVerifiedUser, listingController.renderNewForm);

router
    .route("/:id")
        .get(wrapAsync(listingController.showListing))
        .put(
            isLoggedIn,
            isOwner,
            uploadImages,
            validateListing,
            wrapAsync(listingController.updateListing)
        )
        .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing)
);


//Edit Route
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

// Favourite Route (heart icon)
router.post("/:id/favourite", isLoggedIn, wrapAsync(listingController.toggleFavourite));

// Booking routes (simulated payment)
const bookingController = require("../controllers/bookings.js");
router.get("/:id/checkout", isLoggedIn, isVerifiedUser, wrapAsync(bookingController.renderCheckout));
router.post("/:id/book", isLoggedIn, isVerifiedUser, wrapAsync(bookingController.createBooking));
router.get("/:id/booked/:bookingId", isLoggedIn, wrapAsync(bookingController.showConfirmed));


module.exports = router;