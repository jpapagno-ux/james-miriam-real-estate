"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Area } from "@/lib/areas";

// One map per area. It receives that area's pins only and never loads another area's data.
// The list beside it always shows the same properties, so the map is never the only way in.
// Scrolling the page is never captured: the map asks for two fingers, or Ctrl and scroll.

export type MapPin = { id: string; href: string; title: string; place: string; price: number | null; lat: number; lng: number; approximate?: boolean };

type Group = { pins: MapPin[]; lng: number; lat: number };

const short = (p: number | null) =>
  p == null ? "Ask" : p >= 1e6 ? `$${(Math.round(p / 1e4) / 100).toFixed(2).replace(/\.?0+$/, "")}M` : `$${Math.round(p / 1000)}K`;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Until a keyed map style is set, the preview uses OpenStreetMap's public tiles.
// They are for light testing only and must be replaced before launch.
const previewStyle = {
  version: 8 as const,
  sources: {
    osm: {
      type: "raster" as const,
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm", type: "raster" as const, source: "osm" }],
};

export function PropertyMap({ area, pins }: { area: Area; pins: MapPin[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "ready" | "failed">("idle");
  const [selected, setSelected] = useState<MapPin | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let cancelled = false;
    let cleanup = () => {};

    const start = async () => {
      try {
        const maplibre = await import("maplibre-gl");
        if (cancelled) return;
        maplibre.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const map = new maplibre.Map({
          container: el,
          style: process.env.NEXT_PUBLIC_MAP_STYLE_URL || previewStyle,
          center: area.center,
          zoom: area.zoom,
          cooperativeGestures: true,
          fadeDuration: still ? 0 : 300,
        });
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

        let markers: { remove(): void }[] = [];
        const draw = () => {
          markers.forEach((m) => m.remove());
          markers = [];
          const groups: (Group & { x: number; y: number })[] = [];
          for (const pin of pins) {
            const pt = map.project([pin.lng, pin.lat]);
            const near = groups.find((g) => Math.hypot(g.x - pt.x, g.y - pt.y) < 48);
            if (near) near.pins.push(pin);
            else groups.push({ pins: [pin], lng: pin.lng, lat: pin.lat, x: pt.x, y: pt.y });
          }
          for (const g of groups) {
            const one = g.pins.length === 1 ? g.pins[0] : undefined;
            const b = document.createElement("button");
            b.type = "button";
            b.className = one ? "map-pin" : "map-pin map-cluster";
            b.textContent = one ? short(one.price) : String(g.pins.length);
            b.setAttribute(
              "aria-label",
              one
                ? `${one.title}, ${one.place}, ${one.price == null ? "price on request" : usd.format(one.price)}${one.approximate ? ", approximate location" : ""}`
                : `${g.pins.length} properties here. Zoom in.`,
            );
            b.addEventListener("click", () => {
              if (one) return setSelected(one);
              const bounds = new maplibre.LngLatBounds();
              g.pins.forEach((p) => bounds.extend([p.lng, p.lat]));
              map.fitBounds(bounds, { padding: 96, maxZoom: 17, animate: !still });
            });
            const lng = g.pins.reduce((s, p) => s + p.lng, 0) / g.pins.length;
            const lat = g.pins.reduce((s, p) => s + p.lat, 0) / g.pins.length;
            markers.push(new maplibre.Marker({ element: b }).setLngLat([lng, lat]).addTo(map));
          }
        };

        map.on("load", () => {
          if (pins.length > 1) {
            const bounds = new maplibre.LngLatBounds();
            pins.forEach((p) => bounds.extend([p.lng, p.lat]));
            map.fitBounds(bounds, { padding: 96, maxZoom: 15, animate: false });
          }
          draw();
          setState("ready");
        });
        map.on("moveend", draw);
        cleanup = () => {
          markers.forEach((m) => m.remove());
          map.remove();
        };
      } catch {
        if (!cancelled) setState("failed");
      }
    };

    // Load the map library only when the map is about to be seen.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void start();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      cleanup();
    };
  }, [area, pins]);

  return (
    <section className="pmap" aria-label={`Map of ${area.name} properties`} style={{ "--area": area.accent } as React.CSSProperties}>
      <div className="pmap-frame">
        <div ref={box} className="pmap-canvas" />
        {state === "idle" ? <p className="pmap-status">Loading the map…</p> : null}
        {state === "failed" ? (
          <p className="pmap-status" role="status">
            The map could not load. Every property is in the list below.
          </p>
        ) : null}
        {selected ? (
          <div className="pmap-card" role="dialog" aria-label={selected.title}>
            <p className="pmap-card-price">{selected.price == null ? "Price on request" : usd.format(selected.price)}</p>
            <p className="pmap-card-title">{selected.title}</p>
            <p className="pmap-card-place">
              {selected.place} · {area.name}
              {selected.approximate ? " · approximate location" : ""}
            </p>
            <div className="pmap-card-actions">
              <Link href={selected.href} className="arrow-link">
                View property
              </Link>
              <button type="button" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </div>
      <p className="pmap-hint">
        Zoom with the + and − buttons, or with two fingers on a phone. A numbered pin holds several properties: select
        it to zoom in. Pins marked approximate show the neighbourhood, not the parcel.
      </p>
    </section>
  );
}
