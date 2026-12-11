require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const { storableSlugs } = require("../utils/categories.js");
const { owners, listings } = require("../seed/listings.js");

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});
const geocodingClient = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });

const args = process.argv.slice(2);
const confirm = args.includes("--confirm");
const showBriefs = args.includes("--briefs");

const IMAGES_DIR = path.join(__dirname, "..", "seed-images");
const ALLOWED = [".jpg", ".jpeg", ".png", ".webp", ".avif"];
const MAX_BYTES = 5 * 1024 * 1024;
const pad = (n) => String(n).padStart(2, "0");

// The photos in seed-images/01, seed-images/02 and so on (at most 5 per listing)
const photosFor = (id) => {
    const dir = path.join(IMAGES_DIR, pad(id));
    if (!fs.existsSync(dir)) return [];
    return fs
        .readdirSync(dir)
        .filter((f) => ALLOWED.includes(path.extname(f).toLowerCase()))
        .sort()
        .slice(0, 5)
        .map((f) => path.join(dir, f));
};

(async () => {
    // --briefs: show what photos to look for (no database needed)
    if (showBriefs) {
        listings.forEach((l) => {
            const have = photosFor(l.id).length;
            console.log(`${pad(l.id)}  ${l.title} (${l.location}, ${l.country})`);
            console.log(`      photos: ${have}/${l.photos}   look for: ${l.brief}`);
        });
        return;
    }

    await mongoose.connect(process.env.ATLASDB_URL);
    const problems = [];

    // 1. The owner accounts must exist
    const ownerDocs = [];
    for (const name of owners) {
        const u = await User.findOne({ username: name });
        if (!u) {
            problems.push(`Account not found: "${name}" (check the spelling in seed/listings.js)`);
        } else if (!u.isVerified) {
            console.log(`Note: "${name}" has not verified their email yet. The seed still works.`);
        }
        ownerDocs.push(u);
    }

    // 2. Check every listing: category, photos, map position, duplicates
    const plan = [];
    for (const l of listings) {
        const owner = ownerDocs[l.owner];
        const label = `${pad(l.id)} ${l.title}`;

        if (!storableSlugs.includes(l.category)) {
            problems.push(`${label}: unknown category "${l.category}"`);
        }

        const files = photosFor(l.id);
        if (files.length === 0) {
            problems.push(`${label}: no photos in seed-images/${pad(l.id)}`);
        }
        files.forEach((f) => {
            if (fs.statSync(f).size > MAX_BYTES) {
                problems.push(`${label}: ${path.basename(f)} is larger than 5 MB`);
            }
        });

        let geometry = null;
        try {
            const res = await geocodingClient
                .forwardGeocode({ query: `${l.location}, ${l.country}`, limit: 1 })
                .send();
            if (res.body.features.length) {
                geometry = res.body.features[0].geometry;
            } else {
                problems.push(`${label}: place not found on the map: "${l.location}, ${l.country}"`);
            }
        } catch (e) {
            problems.push(`${label}: map lookup failed (${e.message})`);
        }

        const exists = owner ? await Listing.exists({ title: l.title, owner: owner._id }) : false;
        plan.push({ l, owner, files, geometry, exists: Boolean(exists) });
    }

    // 3. Summary
    const toCreate = plan.filter((p) => !p.exists);
    const perOwner = {};
    const perCategory = {};
    toCreate.forEach((p) => {
        perOwner[owners[p.l.owner]] = (perOwner[owners[p.l.owner]] || 0) + 1;
        perCategory[p.l.category] = (perCategory[p.l.category] || 0) + 1;
    });

    console.log(`\nListings to create: ${toCreate.length}   Already there (skipped): ${plan.length - toCreate.length}`);
    console.log("Per host:", JSON.stringify(perOwner));
    console.log("Per category:", JSON.stringify(perCategory));

    if (problems.length) {
        console.log("\nFix these first:");
        problems.forEach((p) => console.log("  -", p));
        await mongoose.disconnect();
        process.exit(1);
    }

    if (!confirm) {
        console.log("\nEverything looks good. This was a preview, so nothing was written.");
        console.log("Run again with --confirm to upload the photos and create the listings.");
        await mongoose.disconnect();
        return;
    }

    // 4. Upload the photos and create the listings
    let created = 0;
    for (const p of toCreate) {
        const uploaded = [];
        try {
            for (const file of p.files) {
                const r = await cloudinary.uploader.upload(file, { folder: "wanderlust_DEV" });
                uploaded.push({ url: r.secure_url, filename: r.public_id });
            }
            await new Listing({
                title: p.l.title,
                description: p.l.description,
                category: p.l.category,
                price: p.l.price,
                location: p.l.location,
                country: p.l.country,
                owner: p.owner._id,
                images: uploaded,
                geometry: p.geometry,
            }).save();
            created++;
            console.log(`Created ${created}/${toCreate.length}: ${p.l.title}`);
        } catch (e) {
            console.error(`FAILED: ${p.l.title} (${e.message})`);
            for (const u of uploaded) {
                await cloudinary.uploader.destroy(u.filename).catch(() => {});
            }
        }
    }

    console.log(`\nDone. ${created} listings created.`);
    await mongoose.disconnect();
})();