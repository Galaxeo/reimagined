import { Fragment, useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";
import type { Photo } from "../photos";
import "../App.css";

export type PhotoDetails = {
  title?: string;
  text?: string;
  // small grey line, e.g. a date
  note?: string;
  fields?: { label: string; value: string }[];
  links?: { label: string; href: string }[];
};

type Props = {
  photos: Photo[];
  label: string;
  // optional caption for a photo, looked up by its file name
  detailsFor?: (name: string) => PhotoDetails | undefined;
};

export default function PhotoGrid({ photos, label, detailsFor }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const photo = selected !== null ? photos[selected] : undefined;
  const details = photo && detailsFor?.(photo.name);

  // step through the photos, wrapping around at either end
  const step = useCallback(
    (by: number) =>
      setSelected((i) => (i === null ? i : (i + by + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  if (photos.length === 0) {
    return (
      <p style={{ color: "var(--text-subtle)", fontSize: "0.8rem" }}>
        photos coming soon
      </p>
    );
  }

  return (
    <>
      {/* rendered on <body> so the page fade-in can't trap it under the bottom menu */}
      {photo &&
        createPortal(
          <div className="kbInfo" onClick={() => setSelected(null)}>
            {photos.length > 1 && (
              <>
                <button
                  className="photoStep photoStepPrev"
                  aria-label="previous photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  className="photoStep photoStepNext"
                  aria-label="next photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}
            <img
              src={photo.full}
              alt={details?.title ?? details?.text ?? `${label} photo ${selected! + 1}`}
            />
            {details && (
              <div>
                {details.title && (
                  <p style={{ fontSize: "1.5rem" }}>{details.title}</p>
                )}
                {details.text && (
                  <p style={{ fontSize: ".9rem", color: "var(--text-muted)" }}>
                    {details.text}
                  </p>
                )}
                {details.note && (
                  <p style={{ fontSize: ".8rem", color: "var(--text-subtle)" }}>
                    {details.note}
                  </p>
                )}
                {details.fields?.map(({ label, value }) => (
                  <Fragment key={label}>
                    <p
                      style={{
                        fontSize: ".75rem",
                        color: "var(--text-subtle)",
                      }}
                    >
                      {label}
                    </p>
                    <p>{value}</p>
                  </Fragment>
                ))}
                {details.links?.map(({ label, href }) => (
                  <p key={href} style={{ marginTop: "5px" }}>
                    <a
                      className="kbYoutube"
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {label}
                    </a>
                  </p>
                ))}
              </div>
            )}
            <p className="kbInfoClose">close</p>
          </div>,
          document.body,
        )}
      <div className="kbCont">
        {photos.map((p, i) => (
          <div key={p.name} className="photoThumb" onClick={() => setSelected(i)}>
            <img
              className="kbImage"
              src={p.thumb}
              alt={detailsFor?.(p.name)?.title ?? detailsFor?.(p.name)?.text ?? `${label} photo ${i + 1}`}
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </>
  );
}
