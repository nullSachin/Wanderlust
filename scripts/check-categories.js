require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const { storable } = require("../utils/categories.js");

(async () => {
    await mongoose.connect(process.env.ATLASDB_URL);

    console.log("Total listings:", await Listing.countDocuments({}));
    for (const c of storable) {
        const n = await Listing.countDocuments({ category: c.slug });
        console.log(" ", c.name.padEnd(15), n);
    }
    console.log("Without a category:", await Listing.countDocuments({ category: { $exists: false } }));

    await mongoose.disconnect();
})();