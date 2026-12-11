const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");
const { storableSlugs } = require("../utils/categories.js");

const imageSchema = new Schema(
  {
    url: String,
    filename: String,
  },
  { _id: false }
);

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  category: {
    type: String,
    enum: storableSlugs,
  },
  // Old single image: kept so existing listings still load
  image: {
    url: String,
    filename: String,
  },
  // 1 to 5 images
  images: [imageSchema],
  price: Number,
  location: String,
  country: String,
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
});

// All photos of a listing, whether it uses the new list or the old single image
listingSchema.virtual("photos").get(function () {
  if (this.images && this.images.length) return this.images;
  if (this.image && this.image.url) return [this.image];
  return [];
});

// The first photo, used on cards
listingSchema.virtual("cover").get(function () {
  const list = this.photos;
  return list.length ? list[0].url : "";
});

// Smaller copies of the cover photo, made by Cloudinary when the page loads
const resized = (url, options) => (url ? url.replace("/upload/", `/upload/${options}/`) : "");

// Square card photo
listingSchema.virtual("card").get(function () {
  return resized(this.cover, "c_fill,w_600,h_600,q_auto,f_auto");
});

// Large photo for the details page
listingSchema.virtual("hero").get(function () {
  return resized(this.cover, "w_1400,q_auto,f_auto");
});

listingSchema.post("findOneAndDelete", async(listing) => {
  if(listing){
    await Review.deleteMany({_id : {$in: listing.reviews}});
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;