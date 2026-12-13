// Run before committing new photos in src/assets/photos (`npm run photos`). For each new JPEG/PNG:
// 1. saves when and where it was taken to <folder>/meta.json, read from EXIF before it's stripped.
//    GPS is rounded to ~1 km and turned into a place name via OpenStreetMap; edit meta.json freely.
// 2. rotates it upright, caps the long edge at 2400px and strips EXIF (including GPS).
// Safe to re-run: photos already in meta.json, or already small and metadata-free, are skipped.
import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import exifr from "exifr";
import sharp from "sharp";

const ROOT = new URL("../src/assets/photos/", import.meta.url).pathname;
const MAX_EDGE = 2400;
const IMAGE = /\.(jpe?g|png)$/i;

const round = (n) => Math.round(n * 100) / 100; // 2 decimals ≈ 1 km
const pad = (n) => String(n).padStart(2, "0");
// EXIF times have no time zone; read them back as the camera's local date
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

let lastLookup = 0;
async function placeName(lat, lon) {
  // OpenStreetMap's free geocoder allows one request a second
  const wait = lastLookup + 1100 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastLookup = Date.now();
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${lat}&lon=${lon}`;
    const res = await fetch(url, { headers: { "User-Agent": "cheok.works photo prep" } });
    if (!res.ok) return undefined;
    const { name, address = {} } = await res.json();
    const spot = name || address.suburb || address.neighbourhood || address.village || address.town || address.city;
    const area = address.city || address.town || address.village || address.county;
    return [...new Set([spot, area].filter(Boolean))].join(", ") || undefined;
  } catch {
    return undefined;
  }
}

async function readTaken(file) {
  const exif = await exifr.parse(file, { gps: true, pick: ["DateTimeOriginal", "CreateDate"] }).catch(() => null);
  if (!exif) return undefined;
  const taken = {};
  const when = exif.DateTimeOriginal ?? exif.CreateDate;
  if (when instanceof Date) taken.date = localDate(when);
  if (Number.isFinite(exif.latitude) && Number.isFinite(exif.longitude)) {
    taken.lat = round(exif.latitude);
    taken.lon = round(exif.longitude);
    taken.place = await placeName(taken.lat, taken.lon);
  }
  return Object.keys(taken).length ? taken : undefined;
}

async function shrink(file) {
  const { width, height, exif, orientation } = await sharp(file).metadata();
  if (Math.max(width, height) <= MAX_EDGE && !exif && !orientation) return false;
  const tmp = `${file}.tmp`;
  const image = sharp(file)
    .autoOrient()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true });
  await (/\.png$/i.test(file) ? image.png() : image.jpeg({ quality: 85, mozjpeg: true })).toFile(tmp);
  await rename(tmp, file);
  return true;
}

let shrunk = 0;
let described = 0;
for (const folder of await readdir(ROOT, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  const dir = join(ROOT, folder.name);
  const metaPath = join(dir, "meta.json");
  const meta = existsSync(metaPath) ? JSON.parse(await readFile(metaPath, "utf8")) : {};
  let metaChanged = false;

  for (const name of (await readdir(dir)).sort()) {
    if (!IMAGE.test(name)) continue;
    const file = join(dir, name);
    if (!(name in meta)) {
      const taken = await readTaken(file);
      if (taken) {
        meta[name] = taken;
        metaChanged = true;
        described += 1;
        console.log(`saved ${folder.name}/${name}: ${[taken.date, taken.place].filter(Boolean).join(", ")}`);
      }
    }
    if (await shrink(file)) {
      shrunk += 1;
      console.log(`shrunk ${folder.name}/${name}`);
    }
  }

  if (metaChanged) {
    const sorted = Object.fromEntries(Object.entries(meta).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })));
    await writeFile(metaPath, JSON.stringify(sorted, null, 2) + "\n");
  }
}
console.log(shrunk || described ? `done: ${described} described, ${shrunk} shrunk` : "nothing to do");
