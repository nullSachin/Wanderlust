require("dotenv").config();
const mongoose = require("mongoose");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const Listing = require("../models/listing");
const { listings } = require("../seed/listings.js");

const geocoder = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });
const confirm = process.argv.includes("--confirm");

// Same order as seed/listings.js (folder 01 to 50)
const newLocations = [
  "Hauz Khas, New Delhi",            // 01
  "Fort Kochi, Kochi",               // 02
  "Old Town, Prague",                // 03
  "Penestanan, Ubud",                // 04
  "Shinjuku, Tokyo",                 // 05
  "Tripolia Bazaar, Jaipur",         // 06
  "Marine Drive, Mumbai",            // 07
  "Saint-Germain, Paris",            // 08
  "Williamsburg, Brooklyn",          // 09
  "Jordaan, Amsterdam",              // 10
  "Old Manali, Manali",              // 11
  "Happy Valley, Darjeeling",        // 12
  "Zermatt, Valais",                 // 13
  "Pocol, Cortina d'Ampezzo",        // 14
  "Red Mountain, Aspen",             // 15
  "Lake Pichola, Udaipur",           // 16
  "Castlehill, Edinburgh",           // 17
  "Château d'Amboise, Amboise",      // 18
  "Hohenschwangau, Füssen",          // 19
  "Old Town, Dubrovnik",             // 20
  "Anjuna Beach, Goa",               // 21
  "Pererenan, Canggu",               // 22
  "Oia, Santorini",                  // 23
  "Palmeraie, Marrakech",            // 24
  "Madikeri, Coorg",                 // 25
  "Shivpuri, Rishikesh",             // 26
  "Sam Dunes, Jaisalmer",            // 27
  "Vythiri, Wayanad",                // 28
  "Bowness, Windermere",             // 29
  "Castle Valley, Moab",             // 30
  "Pothamedu, Munnar",               // 31
  "Attari, Amritsar",                // 32
  "Castelnuovo Berardenga, Siena",   // 33
  "Little River, Christchurch",      // 34
  "Gangapur Road, Nashik",           // 35
  "Kvaløya, Tromsø",                 // 36
  "Santa Claus Village, Rovaniemi",  // 37
  "Abisko National Park, Abisko",    // 38
  "Eyjafjörður, Akureyri",           // 39
  "Changspa, Leh",                   // 40
  "Tungarli, Lonavala",              // 41
  "Doddabetta, Ooty",                // 42
  "Park Boulevard, Joshua Tree",     // 43
  "Pfeiffer Big Sur, Big Sur",       // 44
  "Triberg Waterfalls, Triberg",     // 45
  "Punnamada, Alleppey",             // 46
  "Dal Lake, Srinagar",              // 47
  "Sydney Gardens, Bath",            // 48
  "Chalong Bay, Phuket",             // 49
  "Darling Harbour, Sydney",         // 50
];

(async () => {
  await mongoose.connect(process.env.ATLASDB_URL);
  console.log("Database:", mongoose.connection.name, confirm ? "(SAVING)" : "(dry run)");

  for (let i = 0; i < listings.length; i++) {
    const seed = listings[i];
    const loc = newLocations[i];
    const doc = await Listing.findOne({ title: seed.title });
    if (!doc) { console.log(`${String(i + 1).padStart(2, "0")} NOT IN DATABASE: ${seed.title}`); continue; }

    const res = await geocoder.forwardGeocode({ query: `${loc}, ${seed.country}`, limit: 1 }).send();
    const feature = res.body.features[0];
    if (!feature) { console.log(`${String(i + 1).padStart(2, "0")} map found nothing for: ${loc}`); continue; }

    console.log(`${String(i + 1).padStart(2, "0")} ${loc}  ->  ${feature.place_name}`);
    if (confirm) {
      await Listing.updateOne({ _id: doc._id }, { $set: { location: loc, geometry: feature.geometry } });
    }
  }
  await mongoose.disconnect();
})();
