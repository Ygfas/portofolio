import sharp from "sharp";
import { mkdir, readFile, stat } from "node:fs/promises";

const SRC = "assets-src/parallax/parallax_layers";
const KATANA_SRC = "assets-src/katana";
const OUT = "public/bg";
const LAYERS = [
  ["layer-01-sky", "layer_01_background_sky_sun.png"],
  ["layer-02-mountains", "layer_02_distant_mountains.png"],
  ["layer-03-pagoda", "layer_03_pagoda_architecture.png"],
  ["layer-04-foliage", "layer_04_midground_foliage.png"],
  ["layer-05-tree", "layer_05_foreground_left_tree.png"],
  ["layer-06-rocks", "layer_06_immediate_foreground_rocks_stream.png"],
];
const SIZES = [
  { w: 1455, q: 82 },
  { w: 1100, q: 78 },
];

// Katana parallax: source portrait 756x1344. 01_background_base tidak dipakai di
// WebGL (opaque -> tampak seperti kartu foto); hanya untuk fallback.
const KATANA = [
  ["aura-back", "02_background_aura.png"],
  ["scabbard", "03_katana_scabbard.png"],
  ["blade", "05_unsheathed_blade.png"],
  ["aura-front", "04_foreground_aura.png"],
];
const KATANA_SIZES = [
  { w: 756, q: 84 },
  { w: 512, q: 80 },
];

await mkdir(OUT, { recursive: true });
await mkdir("public/katana", { recursive: true });
const total = { 1455: 0, 1100: 0 };

for (const { w, q } of SIZES) {
  for (const [name, file] of LAYERS) {
    const out = `${OUT}/${name}-${w}.webp`;
    await sharp(`${SRC}/${file}`).resize({ width: w }).webp({ quality: q, effort: 5 }).toFile(out);
    const size = (await stat(out)).size;
    total[w] += size;
    console.log(name, w, `${Math.round(size / 1024)}KB`);
  }

  const base = await sharp(`${SRC}/${LAYERS[0][1]}`).resize({ width: w }).toBuffer();
  const overlays = [];
  for (const [, file] of LAYERS.slice(1)) {
    overlays.push({ input: await sharp(`${SRC}/${file}`).resize({ width: w }).png().toBuffer() });
  }
  const still = await sharp(base).composite(overlays).webp({ quality: 80 }).toBuffer();
  await sharp(still).toFile(`${OUT}/scene-still-${w}.webp`);
  total[w] += still.length;
  console.log("scene-still", w, `${Math.round(still.length / 1024)}KB`);
}

for (const { w, q } of KATANA_SIZES) {
  for (const [name, file] of KATANA) {
    const out = `public/katana/${name}-${w}.webp`;
    await sharp(`${KATANA_SRC}/${file}`).resize({ width: w }).webp({ quality: q, effort: 5 }).toFile(out);
    console.log("katana", name, w, `${Math.round((await stat(out)).size / 1024)}KB`);
  }
}

const katanaStill = await sharp(`${KATANA_SRC}/${KATANA[0][1]}`)
  .resize({ width: 756 })
  .composite(KATANA.slice(1).map(([, file]) => ({ input: `${KATANA_SRC}/${file}` })))
  .webp({ quality: 82 })
  .toBuffer();
await sharp(katanaStill).toFile("public/katana/still-756.webp");
console.log("katana still", `${Math.round(katanaStill.length / 1024)}KB`);

const cfg = JSON.parse(await readFile(`${SRC}/layers_config.json`, "utf8"));
console.log("bg speeds:", cfg.layers.map((l) => l.speed).join(", "));
console.log(`TOTAL bg 1455: ${Math.round(total[1455] / 1024)}KB | 1100: ${Math.round(total[1100] / 1024)}KB`);
