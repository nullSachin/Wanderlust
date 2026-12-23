const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema(
    {
        listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
        guest: { type: Schema.Types.ObjectId, ref: "User", required: true },
        checkIn: { type: Date, required: true },
        checkOut: { type: Date, required: true },
        guests: { type: Number, required: true, min: 1 },
        nights: { type: Number, required: true, min: 1 },
        pricePerNight: { type: Number, required: true },
        subtotal: { type: Number, required: true },
        serviceFee: { type: Number, required: true },
        total: { type: Number, required: true },
        paymentMethod: { type: String, required: true },
        status: { type: String, enum: ["pending", "paid", "failed"], default: "paid" },
        // true while payments are only a demo (no real money)
        simulated: { type: Boolean, default: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);