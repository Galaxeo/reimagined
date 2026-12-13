// Photos for the hobby pages. Each folder in src/assets/photos/ is read with photosIn("<folder>"):
// drop JPEGs in and they show up, sorted by file name (name them 01-..., 02-... to set the order).
// The build resizes every photo to a small grid thumbnail and a larger webp for viewing,
// so originals can be any size; run `npm run photos` first to shrink huge ones in the repo.
// That script also saves when and where each photo was taken to <folder>/meta.json.

// one entry per photo in <folder>/meta.json; every field is optional
export type Taken = {
  date?: string; // "2026-11-28"
  place?: string; // "Mount Tamalpais, Mill Valley"
  lat?: number; // with lon, adds a "map" link
  lon?: number;
  caption?: string; // a line of text under the place
  strava?: string; // link to the ride on Strava
};
export type Photo = { name: string; thumb: string; full: string; taken?: Taken };

const thumbs = import.meta.glob<string>("./assets/photos/*/*.{jpg,jpeg,JPG,JPEG,png,webp}", {
  eager: true,
  import: "default",
  query: { w: 320, format: "webp", quality: 70 },
});
const fulls = import.meta.glob<string>("./assets/photos/*/*.{jpg,jpeg,JPG,JPEG,png,webp}", {
  eager: true,
  import: "default",
  query: { w: 1600, withoutEnlargement: true, format: "webp", quality: 80 },
});

const metas = import.meta.glob<Record<string, Taken>>("./assets/photos/*/meta.json", {
  eager: true,
  import: "default",
});

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

export function photosIn(folder: string): Photo[] {
  const prefix = `./assets/photos/${folder}/`;
  const meta = metas[`${prefix}meta.json`] ?? {};
  return Object.keys(thumbs)
    .filter((path) => path.startsWith(prefix))
    .sort(byName)
    .map((path) => {
      const name = path.slice(prefix.length);
      return { name, thumb: thumbs[path], full: fulls[path], taken: meta[name] };
    });
}
