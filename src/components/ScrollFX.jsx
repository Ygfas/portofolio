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

    // Parallax isi halaman: elemen ber-`data-parallax` (y) dan `data-parallax-x`
    // (x) bergeser halus saat section-nya melintas viewport, sehingga elemen
    // bisa saling menyilang/masuk-keluar dari tepi. Faktor 0.05 = ~8px, 0.2 = ~32px.
    // scrub tinggi = geseran terasa berat, jejak gerak panjang.
    // Dibuat di idle callback supaya tidak berebut dengan hidrasi/LCP.
    let tweens = [];
    let cancelled = false;
    const startParallax = () => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      tweens = Array.from(document.querySelectorAll("[data-parallax], [data-parallax-x]")).map((el) => {
        const ky = parseFloat(el.dataset.parallax) || 0;
        const kx = parseFloat(el.dataset.parallaxX) || 0;
        return gsap.fromTo(
          el,
          { y: () => -window.innerHeight * ky, x: () => -window.innerWidth * kx },
          {
            y: () => window.innerHeight * ky,
            x: () => window.innerWidth * kx,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 7,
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
