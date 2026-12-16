const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const root = path.join(__dirname, "..");
const pub = path.join(root, "public");
const brand = path.join(root, "brand");
const svg = path.join(pub, "favicon.svg"); // square, tightly cropped
fs.mkdirSync(brand, { recursive: true });

const render = (size) => sharp(svg, { density: 400 }).resize(size, size).png().toBuffer();

// A white square with the logo in the middle (for upload forms and the iPhone icon)
const onWhite = async (canvas, logo, file) => {
  const input = await render(logo);
  await sharp({ create: { width: canvas, height: canvas, channels: 3, background: "#ffffff" } })
    .composite([{ input, gravity: "centre" }])
    .flatten({ background: "#ffffff" })
    .png()
    .toFile(file);
  console.log("Created", path.relative(root, file));
};

(async () => {
  // Browser tab fallback (transparent background)
  const tab = path.join(pub, "favicon-32.png");
  await sharp(svg, { density: 400 }).resize(32, 32).png().toFile(tab);
  console.log("Created", path.relative(root, tab));

  await onWhite(180, 150, path.join(pub, "apple-touch-icon.png"));
  await onWhite(120, 100, path.join(brand, "app-icon-120.png"));
  await onWhite(512, 420, path.join(brand, "app-icon-512.png"));
  await onWhite(1024, 840, path.join(brand, "app-icon-1024.png"));

  // 1200 x 630 preview picture for links shared on WhatsApp, LinkedIn and so on
  const og = await render(400);
  const ogFile = path.join(pub, "images", "logo", "og-image.png");
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#ffffff" } })
    .composite([{ input: og, gravity: "centre" }])
    .flatten({ background: "#ffffff" })
    .png()
    .toFile(ogFile);
  console.log("Created", path.relative(root, ogFile));
})();