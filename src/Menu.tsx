import { useState } from "react";
import "./App.css";

export type Section = "" | "about" | "works";

const ITEMS: { section: Exclude<Section, "">; label: string }[] = [
  { section: "about", label: "cheok" },
  { section: "works", label: "works" },
];

type Props = {
  current: Section;
  onSelect: (section: Section) => void;
};

// the top-left logo and the bottom menu, shared by the home page and the hobby pages
export default function Menu({ current, onSelect }: Props) {
  const [hovered, setHovered] = useState<Section | null>(null);
  // the hovered item grows, so give it the wider column
  const columns = ITEMS.map(({ section }) => (section === hovered ? "2fr" : "1fr")).join(" ");

  return (
    <>
      <div
        className="topLeftLogo"
        style={{ position: "absolute", top: 30, left: 30, fontSize: "13px" }}
        onClick={() => onSelect("")}
      >
        c\w
      </div>
      <div
        className="topMenu"
        style={{ width: hovered ? "125px" : "100px", gridTemplateColumns: columns }}
      >
        {ITEMS.map(({ section, label }) => (
          <p
            key={section}
            className={`${section === hovered ? "scaled" : ""}${section === current ? " active" : ""}`}
            onMouseOver={() => setHovered(section)}
            onMouseOut={() => setHovered(null)}
            onClick={() => onSelect(section)}
          >
            {label}
          </p>
        ))}
      </div>
    </>
  );
}
