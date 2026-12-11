const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const DIR = path.join(__dirname, "..", "seed-images");
const EXT = [".jpg", ".jpeg", ".png", ".webp", ".avif"];
const LIMIT = 4.5 * 1024 * 1024; // a little under the 5 MB limit
const STEPS = [
    { size: 2400, quality: 85 },
    { size: 2000, quality: 80 },
    { size: 1600, quality: 75 },
    { size: 1400, quality: 70 },
];

(async () => {
    let checked = 0;
    let fixed = 0;
    let failed = 0;

    for (const folder of fs.readdirSync(DIR)) {
        const dir = path.join(DIR, folder);
        if (!fs.statSync(dir).isDirectory()) continue;

        for (const file of fs.readdirSync(dir)) {
            const ext = path.extname(file).toLowerCase();
            if (!EXT.includes(ext)) continue;

            const full = path.join(dir, file);
            checked++;
            if (fs.statSync(full).size <= LIMIT) continue;

            // Try smaller sizes until the photo fits
            const input = fs.readFileSync(full);
            let output = null;
            for (const step of STEPS) {
                const buf = await sharp(input)
                    .rotate()
                    .resize({ width: step.size, height: step.size, fit: "inside", withoutEnlargement: true })
                    .jpeg({ quality: step.quality, mozjpeg: true })
                    .toBuffer();
                if (buf.length <= LIMIT) {
                    output = buf;
                    break;
                }
            }

            if (!output) {
                console.log(`Could not shrink ${folder}/${file}. Please replace it with a smaller photo.`);
                failed++;
                continue;
            }

            const newPath = path.join(dir, path.basename(file, ext) + ".jpg");
            fs.writeFileSync(newPath, output);
            if (newPath !== full) fs.unlinkSync(full);

            console.log(`Shrunk ${folder}/${file}: ${(input.length / 1048576).toFixed(1)} MB -> ${(output.length / 1048576).toFixed(1)} MB`);
            fixed++;
        }
    }

    console.log(`\nChecked ${checked} photos. Shrunk ${fixed}. Could not shrink ${failed}.`);
})();