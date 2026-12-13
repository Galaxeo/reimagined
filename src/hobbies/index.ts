import type { ComponentType } from "react";
import { photosIn } from "../photos";
import Cycling from "./Cycling";
import Badminton from "./Badminton";
import Keyboards from "./Keyboards";

// labelZh is an optional Chinese title shown, quieter, next to the label
type Hobby = { slug: string; label: string; labelZh?: string; Page: ComponentType; visible?: boolean };

// Each hobby is its own page component; this list sets the menu order and the /hobbies/<slug> URLs.
// A hobby with `visible: false` is left out of the menu, the about page and its URL.
const all: Hobby[] = [
  { slug: "cycling", label: "cycling", labelZh: "骑行", Page: Cycling },
  // shows up once photos are added to src/assets/photos/badminton/
  { slug: "badminton", label: "badminton", Page: Badminton, visible: photosIn("badminton").length > 0 },
  { slug: "keyboards", label: "keyboards", labelZh: "键盘", Page: Keyboards },
];

export const hobbies = all.filter(({ visible }) => visible !== false);
