import { photosIn } from "../photos";
import PhotoGrid from "./PhotoGrid";

const photos = photosIn("badminton");

export default function Badminton() {
  return <PhotoGrid photos={photos} label="badminton" />;
}
