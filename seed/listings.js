// Put the usernames of your 8 real host accounts here (exactly as they are on the site)
const owners = [
    "mantu.homes",
    "ashish.hosting",
    "shikha.stays",
    "rajtilak.retreats",
    "staysbysachin",
    "washfe.explores",
    "abhijeet.gateways",
    "bikash.bnb",
];

// [title, location, country, price in INR, category, photos to collect, photo brief, description]
const rows = [
    // ----- Rooms -----
    ["Sunny Room near Hauz Khas Village", "New Delhi", "India", 1800, "rooms", 2, "bright bedroom, double bed, plants", "A bright private room in a friendly home, a short walk from cafes and the metro. It has a double bed, a work desk and fast Wi-Fi."],
    ["Quiet Room in a Fort Kochi Heritage Home", "Kochi", "India", 1400, "rooms", 2, "simple room, wooden shutters, old house", "A calm room in a restored heritage home, a few minutes from the sea front and art cafes. Breakfast with local dishes is served on the veranda."],
    ["Cozy Attic Room in the Old Town", "Prague", "Czech Republic", 3400, "rooms", 2, "attic room, sloped ceiling, small window", "A cozy attic room with sloped wooden beams and a view over red rooftops. The main square and the river are both a short walk away."],
    ["Garden-View Room in Ubud", "Ubud", "Indonesia", 2600, "rooms", 2, "room opening to a tropical garden", "A peaceful room that opens onto a tropical garden. Rice fields, small cafes and yoga studios are all within walking distance."],
    ["Minimal Room near Shinjuku Station", "Tokyo", "Japan", 3500, "rooms", 2, "clean minimalist room, low bed", "A clean, minimal room on a quiet street close to Shinjuku Station. It is a simple base for exploring the city by train."],

    // ----- Iconic cities -----
    ["Heritage Haveli Suite near the City Palace", "Jaipur", "India", 5800, "iconic-cities", 2, "haveli suite, carved arches, courtyard", "A spacious suite in a restored haveli with carved arches and a quiet courtyard. The City Palace and the old bazaars are a short ride away."],
    ["Sea-Facing Apartment on Marine Drive", "Mumbai", "India", 8500, "iconic-cities", 2, "apartment living room, sea view", "A bright apartment with sea views and an evening breeze. Cafes, the promenade and the railway station are close by."],
    ["Balcony Apartment on the Left Bank", "Paris", "France", 8800, "iconic-cities", 2, "Paris apartment, balcony, rooftops", "A charming apartment with a small balcony over the rooftops. Bakeries, bookshops and the river are right outside the door."],
    ["Loft with a Skyline View in Brooklyn", "Brooklyn", "United States", 9000, "iconic-cities", 2, "loft with big windows, city skyline", "A high-ceilinged loft with large windows and a view of the Manhattan skyline. Subway lines make the rest of the city easy to reach."],
    ["Canal-Side Flat in the Old Town", "Amsterdam", "Netherlands", 7800, "iconic-cities", 2, "flat beside a canal, brick houses", "A light-filled flat on a quiet canal in the old town. Museums, markets and tram stops are all within a short walk."],

    // ----- Mountains -----
    ["Pine Cabin with Snow Peak Views", "Manali", "India", 4200, "mountains", 2, "wooden cabin, pine trees, snow peaks", "A warm wooden cabin among pine trees with views of the snow peaks. It has a fireplace and a deck for slow mornings with tea."],
    ["Cottage with Kanchenjunga Views", "Darjeeling", "India", 3800, "mountains", 2, "hill cottage, tea gardens, mountain view", "A cozy cottage above the tea gardens with views of Kanchenjunga on clear mornings. Trails and tea estates start at the gate."],
    ["Alpine Chalet with a Fireplace", "Zermatt", "Switzerland", 8000, "mountains", 2, "alpine chalet, snow, wooden interior", "A traditional wooden chalet with a stone fireplace and a view of the Matterhorn. Ski lifts and hiking trails are close by."],
    ["Lakeside Lodge under the Dolomites", "Cortina d'Ampezzo", "Italy", 7500, "mountains", 2, "mountain lodge, lake, jagged peaks", "A quiet lodge by a mountain lake with jagged peaks all around. In summer there are trails, and in winter the slopes open nearby."],
    ["Log House in the Rocky Mountains", "Aspen", "United States", 7900, "mountains", 2, "log house, aspen trees, mountains", "A spacious log house with big windows and an outdoor hot tub. Trails, a river and the town centre are a short drive away."],

    // ----- Castles -----
    ["Lakeview Palace Wing", "Udaipur", "India", 18000, "castles", 2, "palace suite, lake view, marble balcony", "A stay in a quiet wing of a lake palace, with a marble balcony over the water. Sunset boat rides leave from the nearby ghat."],
    ["Tower Apartment in a Medieval Castle", "Edinburgh", "United Kingdom", 16000, "castles", 2, "stone tower room, castle on a hill", "A stone tower apartment with thick walls, arched windows and a view of the old town. The castle and the Royal Mile are a short walk away."],
    ["Riverside Chateau Room", "Amboise", "France", 22000, "castles", 2, "chateau bedroom, river, stone facade", "An elegant room in a chateau beside the river, with period furniture and a garden. Vineyards and other chateaux are an easy drive."],
    ["Fairytale Tower Suite", "Füssen", "Germany", 19000, "castles", 2, "round tower suite, forest view", "A round tower suite with a canopy bed and a view across the forest. Famous castles and Alpine lakes are close by."],
    ["Fortress Retreat above the Sea", "Dubrovnik", "Croatia", 17000, "castles", 2, "stone fortress, sea view, old walls", "A stay inside old stone walls with the sea glittering below. The old town and the harbour are a few minutes on foot."],

    // ----- Amazing pools -----
    ["Infinity Pool Villa among the Palms", "Anjuna, Goa", "India", 14000, "amazing-pools", 2, "villa with infinity pool, palm trees", "A modern villa with a private infinity pool surrounded by palms. Beaches, shacks and markets are a short scooter ride away."],
    ["Private Pool Villa in the Rice Fields", "Canggu", "Indonesia", 11000, "amazing-pools", 2, "villa, private pool, rice fields", "A bright villa with a private pool and views of green rice fields. Surf beaches and cafes are a few minutes away."],
    ["Clifftop Villa with a Sunset Pool", "Santorini", "Greece", 24000, "amazing-pools", 2, "whitewashed villa, pool, sea cliff", "A whitewashed villa on the cliff edge with a pool facing the sunset. Narrow village lanes and the caldera views are right outside."],
    ["Desert Retreat with a Plunge Pool", "Marrakech", "Morocco", 12000, "amazing-pools", 2, "courtyard plunge pool, terraces", "A quiet retreat with a courtyard plunge pool and shaded terraces. The medina and its markets are a short drive away."],
    ["Poolside Cottage in the Coffee Hills", "Coorg", "India", 9000, "amazing-pools", 2, "cottage with pool, misty hills", "A cottage with a pool set among coffee plantations and misty hills. Waterfalls and walking trails are nearby."],

    // ----- Camping -----
    ["Riverside Tents near Rishikesh", "Rishikesh", "India", 2200, "camping", 2, "tents on a riverbank, bonfire", "Comfortable tents on a quiet bank of the Ganga with a bonfire in the evening. Rafting and yoga sessions can be found nearby."],
    ["Desert Camp under the Stars", "Jaisalmer", "India", 3800, "camping", 2, "desert camp, sand dunes, lanterns", "A camp among the sand dunes with lantern-lit tents and clear night skies. Camel rides at sunset are a short walk from the tents."],
    ["Forest Glamping Tent", "Wayanad", "India", 3200, "camping", 2, "glamping tent in a forest, bed inside", "A tent with a real bed, a private bathroom and a deck in the forest. Birdsong wakes you up, and trekking trails start nearby."],
    ["Lakeside Tent in the Lake District", "Windermere", "United Kingdom", 4200, "camping", 2, "bell tent beside a lake, green hills", "A bell tent beside the lake with views of green hills and misty mornings. Short walks lead to villages and boat jetties."],
    ["Canyon Camp with a Fire Pit", "Moab", "United States", 3600, "camping", 2, "red rock canyon, tent, fire pit", "A camp among red rock canyons with a fire pit and wide night skies. National park trails are a short drive away."],

    // ----- Farms -----
    ["Organic Farm Stay in the Tea Hills", "Munnar", "India", 3400, "farms", 2, "farmhouse, tea hills, vegetable garden", "A farm stay where you can pick vegetables and spices before cooking with the family. Tea estates and viewpoints are close by."],
    ["Mustard Field Farmhouse", "Amritsar", "India", 2600, "farms", 2, "farmhouse, yellow mustard fields", "A simple farmhouse surrounded by golden fields, with fresh milk and home cooking. The city and its famous sights are a short drive away."],
    ["Olive Grove Farmhouse", "Siena", "Italy", 5800, "farms", 2, "stone farmhouse, olive trees, hills", "A stone farmhouse among olive trees and rolling hills. You can join the olive harvest in season and eat at a long outdoor table."],
    ["Pasture Cottage on a Dairy Farm", "Christchurch", "New Zealand", 5200, "farms", 2, "cottage, green pasture, cows", "A snug cottage on a working dairy farm with wide green pastures and mountains in the distance. Children love meeting the calves."],
    ["Vineyard Stay with Harvest Walks", "Nashik", "India", 4800, "farms", 2, "vineyard rows, farmhouse, sunset", "A stay among vineyards with guided walks during the grape harvest. Tasting rooms and temples are a short drive away."],

    // ----- Arctic -----
    ["Aurora Cabin on a Frozen Lake", "Tromsø", "Norway", 21000, "arctic", 2, "wooden cabin, snowy lake, northern lights", "A warm cabin by a frozen lake, with large windows facing the sky for the northern lights. Dog sledding tours start nearby."],
    ["Glass-Roof Cabin for Northern Lights", "Rovaniemi", "Finland", 24000, "arctic", 2, "glass roof cabin in snow, aurora", "A cabin with a glass roof, so you can watch the aurora from bed. Reindeer farms and the Arctic Circle line are close."],
    ["Snow Cabin near Abisko", "Abisko", "Sweden", 19000, "arctic", 2, "snow cabin, boreal forest, starry sky", "A simple snow cabin at the edge of a national park, known for clear skies. Skiing and snowshoe trails start at the door."],
    ["Fjord-Side Lodge in the Snow", "Akureyri", "Iceland", 17000, "arctic", 2, "lodge, snowy fjord, mountains", "A wooden lodge by a fjord with snowy mountains all around. Hot springs and whale watching tours are nearby."],
    ["Snowbound Cottage in the Himalayan Desert", "Leh", "India", 9500, "arctic", 2, "stone cottage, snow, Ladakh mountains", "A heated cottage in the quiet Ladakh winter, with white peaks on every side. Monasteries and frozen rivers are a short drive away."],

    // ----- Domes -----
    ["Geodesic Dome under the Stars", "Lonavala", "India", 7500, "domes", 2, "geodesic dome, hills, night sky", "A geodesic dome with a skylight over the bed and a deck facing the valley. It is a peaceful base during the monsoon."],
    ["Glass Dome in the Pine Forest", "Ooty", "India", 8200, "domes", 2, "glass dome among pine trees, mist", "A glass-walled dome in a pine forest, with morning mist and a private fire pit. The lake and the botanical garden are close."],
    ["Desert Dome Suite", "Joshua Tree", "United States", 13500, "domes", 2, "dome in the desert, Joshua trees, sunset", "A dome suite among Joshua trees, with a private soaking tub and a view of endless stars. The national park entrance is a short drive."],
    ["Seaside Dome with Ocean Views", "Big Sur", "United States", 14500, "domes", 2, "dome on a coastal cliff, ocean", "A dome on a coastal ridge with the ocean stretching out below. Redwood trails and a quiet beach are a short drive away."],
    ["Bubble Dome in a Black Forest Meadow", "Triberg", "Germany", 12000, "domes", 2, "transparent dome in a meadow, forest", "A transparent dome in a quiet meadow at the edge of the forest. Lie back and watch the stars, and wake up to birdsong."],

    // ----- Boats -----
    ["Traditional Houseboat on the Backwaters", "Alleppey", "India", 7500, "boats", 2, "Kerala houseboat, backwaters, palms", "A traditional houseboat with a sun deck and a cook on board. Drift past palm-lined canals and village life all day."],
    ["Houseboat on Dal Lake", "Srinagar", "India", 6500, "boats", 2, "wooden houseboat, Dal Lake, mountains", "A carved wooden houseboat with a view of the lake and the mountains behind it. Shikara rides and floating markets are at your doorstep."],
    ["Canal Barge with a Sun Deck", "Bath", "United Kingdom", 9500, "boats", 2, "narrowboat on a canal, countryside", "A cozy narrowboat moored on a quiet canal, with a sun deck and a wood stove. The town and its old baths are a short walk."],
    ["Sailing Yacht in the Harbour", "Phuket", "Thailand", 11500, "boats", 2, "sailing yacht, harbour, blue sea", "A sailing yacht with two cabins, moored in a calm harbour. Island day trips can be arranged from the pier."],
    ["Floating Studio near the Harbour", "Sydney", "Australia", 10500, "boats", 2, "floating home, harbour, city skyline", "A modern floating studio with big windows and a deck over the water. Ferries and the city centre are close."],
];

// Each listing goes to the next host in the list, so every host gets 6 or 7 listings
const listings = rows.map((r, i) => ({
    id: i + 1,
    owner: i % owners.length,
    title: r[0],
    location: r[1],
    country: r[2],
    price: r[3],
    category: r[4],
    photos: r[5],
    brief: r[6],
    description: r[7],
}));

module.exports = { owners, listings };