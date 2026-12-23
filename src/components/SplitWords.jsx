"use client";

/* Heading "pecah": tiap kata masuk dari bawah dengan rotasi, tersambung ke scroll
   (scrub) sehingga bisa berbalik arah saat digulir ke atas. */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SplitWords({ text, as: Tag = "span", className = "", stagger = 0.07, fill = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const words = el.querySelectorAll("[data-word]");

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 52, rotate: 6, ...(fill ? { opacity: 0.3 } : {}) },
        {
          yPercent: 0,
          rotate: 0,
          ...(fill ? { opacity: 1 } : {}),
          ease: "none",
          stagger,
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            end: "bottom 52%",
            scrub: 4,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [stagger, fill]);

  return (
    <Tag ref={ref} className={className}>
      {text.split(" ").map((word, index) => (
        <span key={`${word}-${index}`} data-word className="inline-block will-change-transform">
          {word}
          {index < text.split(" ").length - 1 ? "\u00a0" : ""}
        </span>
      ))}
    </Tag>
  );
}
