const Listing = require("../models/listing");
const Booking = require("../models/booking");

const SERVICE_FEE_RATE = 0.1;
const METHODS = ["UPI", "Card", "Net banking", "Wallet"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Works out nights and prices on the server, so the browser cannot change the price
const buildQuote = (listing, input) => {
    const checkIn = input.checkIn || "";
    const checkOut = input.checkOut || "";
    const guests = Number(input.guests);

    if (!DATE_RE.test(checkIn) || !DATE_RE.test(checkOut) ||
        isNaN(new Date(checkIn)) || isNaN(new Date(checkOut))) {
        return { error: "Please choose your check-in and check-out dates." };
    }
    const today = new Date().toISOString().slice(0, 10);
    if (checkIn < today) return { error: "Check-in cannot be in the past." };
    if (checkOut <= checkIn) return { error: "Check-out must be after check-in." };

    const nights = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);
    if (nights > 30) return { error: "You can book a maximum of 30 nights at a time." };
    if (!Number.isInteger(guests) || guests < 1 || guests > 16) {
        return { error: "Guests must be a number from 1 to 16." };
    }

    const pricePerNight = Number(listing.price);
    if (!pricePerNight || pricePerNight < 0) {
        return { error: "This listing has no price set." };
    }

    const subtotal = pricePerNight * nights;
    const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE);
    return {
        quote: { checkIn, checkOut, guests, nights, pricePerNight, subtotal, serviceFee, total: subtotal + serviceFee },
    };
};

const loadBookable = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id).populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        res.redirect("/listings");
        return null;
    }
    if (listing.owner && listing.owner._id.equals(req.user._id)) {
        req.flash("error", "You cannot book your own listing.");
        res.redirect(`/listings/${id}`);
        return null;
    }
    return listing;
};

module.exports.renderCheckout = async (req, res) => {
    const listing = await loadBookable(req, res);
    if (!listing) return;

    const { quote, error } = buildQuote(listing, req.query);
    if (error) {
        req.flash("error", error);
        return res.redirect(`/listings/${listing._id}`);
    }
    res.render("bookings/checkout.ejs", { listing, quote, methods: METHODS });
};

module.exports.createBooking = async (req, res) => {
    const listing = await loadBookable(req, res);
    if (!listing) return;

    const { quote, error } = buildQuote(listing, req.body);
    if (error) {
        req.flash("error", error);
        return res.redirect(`/listings/${listing._id}`);
    }

    const method = req.body.paymentMethod;
    if (!METHODS.includes(method)) {
        req.flash("error", "Please choose a payment method.");
        const q = new URLSearchParams({ checkIn: quote.checkIn, checkOut: quote.checkOut, guests: quote.guests });
        return res.redirect(`/listings/${listing._id}/checkout?${q}`);
    }

    // Do not allow two paid bookings for the same dates
    const taken = await Booking.exists({
        listing: listing._id,
        status: "paid",
        checkIn: { $lt: new Date(quote.checkOut) },
        checkOut: { $gt: new Date(quote.checkIn) },
    });
    if (taken) {
        req.flash("error", "Sorry, those dates are already booked. Please choose other dates.");
        return res.redirect(`/listings/${listing._id}`);
    }

    const booking = await Booking.create({
        listing: listing._id,
        guest: req.user._id,
        checkIn: new Date(quote.checkIn),
        checkOut: new Date(quote.checkOut),
        guests: quote.guests,
        nights: quote.nights,
        pricePerNight: quote.pricePerNight,
        subtotal: quote.subtotal,
        serviceFee: quote.serviceFee,
        total: quote.total,
        paymentMethod: method,
    });

    res.redirect(`/listings/${listing._id}/booked/${booking._id}`);
};

module.exports.showConfirmed = async (req, res) => {
    const { id, bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("listing");
    if (!booking || !booking.listing || !booking.guest.equals(req.user._id) ||
        !booking.listing._id.equals(id)) {
        req.flash("error", "Booking not found.");
        return res.redirect("/listings");
    }
    res.render("bookings/confirmed.ejs", { booking, listing: booking.listing });
};

module.exports.myTrips = async (req, res) => {
    const bookings = await Booking.find({ guest: req.user._id, status: "paid" })
        .populate("listing")
        .sort({ checkIn: 1 });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const upcoming = bookings.filter((b) => b.checkOut >= today);
    const past = bookings.filter((b) => b.checkOut < today).reverse();

    res.render("bookings/trips.ejs", { upcoming, past });
};