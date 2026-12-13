import { photosIn, type Taken } from "../photos";
import PhotoGrid, { type PhotoDetails } from "./PhotoGrid";
import Gear, { type GearItem } from "./Gear";

const photos = photosIn("cycling");

// e.g. { label: "bike", value: "…", href: "optional link" }; the section is hidden while empty
const gear: GearItem[] = [];

function formatDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// caption from meta.json in the photo folder (fields are listed on Taken in photos.ts)
function describe({ date, place, lat, lon, caption, strava }: Taken): PhotoDetails | undefined {
  const links = [
    strava && { label: "strava", href: strava },
    lat !== undefined &&
      lon !== undefined && {
        label: "map",
        href: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=13/${lat}/${lon}`,
      },
  ].filter((link) => !!link);
  // place is the headline; the caption and date are smaller lines under it
  const details = { title: place, text: caption, note: date && formatDate(date), links };
  return place || caption || date || links.length ? details : undefined;
}

const details = Object.fromEntries(photos.map(({ name, taken }) => [name, taken && describe(taken)]));

export default function Cycling() {
  return (
    <>
      <PhotoGrid photos={photos} label="cycling" detailsFor={(name) => details[name]} />
      <Gear items={gear} />
    </>
  );
}
