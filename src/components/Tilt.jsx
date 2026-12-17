"use client";

/* Tilt ringan mengikuti pointer: dipakai panel kaca besar supaya terasa "benda",
   bukan gambar datar. quickTo = gerak berat dengan trail lembut. */

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Tilt({ children, className = "", max = 6, lift = 10 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const rx = gsap.quickTo(el, "rotationX", { duration: 1.4, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.9, ease: "power3.out" });
    const tz = gsap.quickTo(el, "z", { duration: 0.9, ease: "power3.out" });
    gsap.set(el, { transformPerspective: 900 });

    const move = (event) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rx(-py * max);
      ry(px * max);
      tz(lift);
    };
    const leave = () => {
      rx(0);
      ry(0);
      tz(0);
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(el);
    };
  }, [max, lift]);

  return (
    <div ref={ref} className={className} style={{ transformStyle: "preserve-3d", willChange: "transform" }}>
      {children}
    </div>
  );
}
