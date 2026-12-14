import { Fragment, useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from "lucide-react";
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

// a horizontal swipe must travel this far (px), and more sideways than up/down, to change photos
const SWIPE_MIN = 50;

export default function PhotoGrid({ photos, label, detailsFor }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const photo = selected !== null ? photos[selected] : undefined;
  // fullscreen: the photo fills the screen and the caption hides
  const [expanded, setExpanded] = useState(false);
  const viewerRef = useRef<HTMLDivElement>(null);
  const details = photo && detailsFor?.(photo.name);

  // step through the photos, wrapping around at either end
  const step = useCallback(
    (by: number) =>
      setSelected((i) => (i === null ? i : (i + by + photos.length) % photos.length)),
    [photos.length],
  );

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  function onTouchStart(e: TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || photos.length < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // swipe left for the next photo, right for the previous
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }

  const toggleExpanded = useCallback(() => {
    if (expanded) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setExpanded(false);
    } else {
      // real browser fullscreen where allowed (not iPhone Safari); the photo fills the window either way
      viewerRef.current?.requestFullscreen?.().catch(() => {});
      setExpanded(true);
    }
  }, [expanded]);

  const close = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setExpanded(false);
    setSelected(null);
  }, []);

  // leaving browser fullscreen another way (e.g. the browser's own Esc) ends expanded mode too
  useEffect(() => {
    function onFullscreenChange() {
      if (!document.fullscreenElement) setExpanded(false);
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      // Escape steps out of fullscreen first, then closes the viewer
      if (e.key === "Escape") {
        if (expanded) toggleExpanded();
        else close();
      }
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, expanded, toggleExpanded, close]);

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
          // only "close" (or Escape) closes it, so a stray tap or swipe doesn't
          <div
            ref={viewerRef}
            className={`kbInfo${expanded ? " photoExpanded" : ""}`}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <button
              className="photoStep photoExpandToggle"
              aria-label={expanded ? "exit full screen" : "full screen"}
              onClick={toggleExpanded}
            >
              {expanded ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
            {photos.length > 1 && (
              <>
                <button
                  className="photoStep photoStepPrev"
                  aria-label="previous photo"
                  onClick={() => step(-1)}
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  className="photoStep photoStepNext"
                  aria-label="next photo"
                  onClick={() => step(1)}
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}
            <img
              src={photo.full}
              alt={details?.title ?? details?.text ?? `${label} photo ${selected! + 1}`}
            />
            {details && !expanded && (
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
                    >
                      {label}
                    </a>
                  </p>
                ))}
              </div>
            )}
            {!expanded && (
              <p className="kbInfoClose" onClick={close}>
                close
              </p>
            )}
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
