"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// The whole motion system's JavaScript: one observer.
// Content is fully visible without it. Elements marked data-reveal are only
// hidden after this component has run, and only for visitors who have not asked
// for reduced motion. Anything already on screen is shown immediately, so
// nothing a visitor is looking at ever blinks out.

export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const vh = window.innerHeight;
    for (const el of targets) {
      if (el.getBoundingClientRect().top < vh * 0.92) el.classList.add("is-in", "no-anim");
    }
    document.documentElement.classList.add("motion");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    for (const el of targets) if (!el.classList.contains("is-in")) io.observe(el);

    return () => io.disconnect();
  }, [pathname]);

  return null;
}
