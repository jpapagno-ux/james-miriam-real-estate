"use client";

import Link from "next/link";
import { useRef } from "react";
import { Slot } from "./Slot";

export type GalleryPlace = {
  name: string;
  href: string;
  line: string;
  personal?: string;
  photoBrief: string;
  tone: "navy" | "espresso" | "sand";
};

// A native horizontal scroller with scroll snapping. Swipe, trackpad, keyboard and
// the two buttons all drive the same scroll position; nothing is hijacked.
export function PlacesGallery({ places }: { places: GalleryPlace[] }) {
  const track = useRef<HTMLUListElement | null>(null);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step * 2, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div className="gallery">
      <div className="gallery-controls">
        <button type="button" onClick={() => move(-1)} aria-label="Previous places">
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" onClick={() => move(1)} aria-label="Next places">
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <ul className="gallery-track" ref={track} tabIndex={0} aria-label="Signature places">
        {places.map((p, i) => (
          <li key={p.href} data-reveal style={{ ["--i" as string]: Math.min(i, 4) }}>
            <Link href={p.href} className="place">
              <Slot tone={p.tone} brief={p.photoBrief} />
              <span className="place-name">{p.name}</span>
              <span className="place-line">{p.line}</span>
              {p.personal ? <span className="place-personal">{p.personal}</span> : null}
              <span className="place-more">Explore {p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
