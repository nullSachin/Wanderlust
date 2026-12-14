require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing");
require("../models/user");

(async () => {
  await mongoose.connect(process.env.ATLASDB_URL);
  console.log("Database:", mongoose.connection.name);

  const listings = await Listing.find({}).populate("owner");
  let bad = 0;
  for (const l of listings) {
    const problems = [];
    if (!l.owner) problems.push("owner missing");
    if (!l.geometry || !l.geometry.coordinates || !l.geometry.coordinates.length) problems.push("no map location");
    if (!l.photos.length) problems.push("no photos");
    if (!l.category) problems.push("no category");
    if (problems.length) {
      bad++;
      console.log(`${l._id}  ${l.title}: ${problems.join(", ")}`);
    }
  }
  console.log(`Checked ${listings.length} listings, ${bad} with problems.`);
  await mongoose.disconnect();
})();