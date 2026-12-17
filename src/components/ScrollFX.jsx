"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ScrollFX() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(document.querySelectorAll("[data-reveal]"));

    if (reduced) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );

    items.forEach((el) => observer.observe(el));

    // Parallax isi halaman: elemen ber-`data-parallax` bergeser halus saat
    // section-nya melintas viewport. Faktor 0.05 = ~8px, 0.2 = ~32px.
    // scrub tinggi = geseran terasa berat, jejak gerak panjang.
    // Dibuat di idle callback supaya tidak berebut dengan hidrasi/LCP.
    let tweens = [];
    let cancelled = false;
    const startParallax = () => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      tweens = Array.from(document.querySelectorAll("[data-parallax]")).map((el) => {
        const k = parseFloat(el.dataset.parallax) || 0.08;
        return gsap.fromTo(
          el,
          { y: -160 * k, rotate: -k * 6 },
          {
            y: 160 * k,
            rotate: k * 6,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.8,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(startParallax, { timeout: 1200 })
      : setTimeout(startParallax, 400);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      tweens.forEach((tween) => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    };
  }, []);

  return null;
}
