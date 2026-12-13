import type { ComponentType } from "react";
import { photosIn } from "../photos";
import Cycling from "./Cycling";
import Badminton from "./Badminton";
import Keyboards from "./Keyboards";

type Hobby = { slug: string; label: string; Page: ComponentType; visible?: boolean };

// Each hobby is its own page component; this list sets the menu order and the /hobbies/<slug> URLs.
// A hobby with `visible: false` is left out of the menu, the about page and its URL.
const all: Hobby[] = [
  { slug: "cycling", label: "cycling", Page: Cycling },
  // shows up once photos are added to src/assets/photos/badminton/
  { slug: "badminton", label: "badminton", Page: Badminton, visible: photosIn("badminton").length > 0 },
  { slug: "keyboards", label: "keyboards", Page: Keyboards },
];

export const hobbies = all.filter(({ visible }) => visible !== false);
