// One shared list used by the forms, the homepage icons and the Experiences page
const categories = [
    { slug: "trending", name: "Trending", icon: "fa-solid fa-fire", auto: true, blurb: "The stays travelers are loving right now." },
    { slug: "rooms", name: "Rooms", icon: "fa-solid fa-bed", blurb: "Private rooms and cozy corners for a simple stay." },
    { slug: "iconic-cities", name: "Iconic cities", icon: "fa-solid fa-mountain-city", blurb: "Stay close to the sights in famous cities." },
    { slug: "mountains", name: "Mountains", icon: "fa-solid fa-mountain", blurb: "Fresh air, big views and quiet trails." },
    { slug: "castles", name: "Castles", icon: "fa-brands fa-fort-awesome", blurb: "Sleep somewhere with real history." },
    { slug: "amazing-pools", name: "Amazing Pools", icon: "fa-solid fa-person-swimming", blurb: "Stays where the pool is the star." },
    { slug: "camping", name: "Camping", icon: "fa-solid fa-campground", blurb: "Tents, cabins and nights under the stars." },
    { slug: "farms", name: "Farms", icon: "fa-solid fa-cow", blurb: "Slow days, fresh food and open fields." },
    { slug: "arctic", name: "Arctic", icon: "fa-regular fa-snowflake", blurb: "Snowy escapes in the far north." },
    { slug: "domes", name: "Domes", icon: "fa-solid fa-igloo", blurb: "Round, bright and a little different." },
    { slug: "boats", name: "Boats", icon: "fa-solid fa-ship", blurb: "Wake up on the water." },
];

// "Trending" is calculated, so a host cannot choose it
const storable = categories.filter((c) => !c.auto);

module.exports = {
    categories,
    storable,
    storableSlugs: storable.map((c) => c.slug),
    findBySlug: (slug) => categories.find((c) => c.slug === slug) || null,
};