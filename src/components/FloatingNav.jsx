"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/sections.mjs";
import AnimatedThemeToggler from "@/components/AnimatedThemeToggler";

export default function FloatingNav() {
  const [active, setActive] = useState(null);
  const pillRef = useRef(null);

  useEffect(() => {
    const sections = SECTIONS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = SECTIONS.findIndex((item) => item.id === entry.target.id);
            if (index >= 0) setActive(index);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // "liquid": sorotan lembut mengikuti kursor di dalam pill.
  const onPointerMove = (event) => {
    const pill = pillRef.current;
    if (!pill) return;
    const rect = pill.getBoundingClientRect();
    pill.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    pill.style.setProperty("--my", `${event.clientY - rect.top}px`);
    pill.style.setProperty("--liquid", "1");
  };
  const onPointerLeave = () => {
    pillRef.current?.style.setProperty("--liquid", "0");
  };

  const goTo = (index) => {
    const section = document.getElementById(SECTIONS[index].id);
    if (!section) return;
    if (window.lenis) window.lenis.scrollTo(section, { duration: 1.2 });
    else section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="Navigasi cepat"
      className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 md:bottom-6"
    >
      <div className="flex max-w-full items-center gap-2">
        <AnimatedThemeToggler
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-glass-line bg-glass text-ink backdrop-blur-xl transition-transform duration-300 hover:-translate-y-0.5 [&>svg]:h-5 [&>svg]:w-5"
          duration={450}
        />

        <div
          ref={pillRef}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          className="relative flex items-center gap-0.5 overflow-x-auto rounded-full border border-glass-line bg-glass p-1.5 backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <span aria-hidden="true" className="nav-liquid" />

          {SECTIONS.map((item, index) => {
            const isActive = active === index;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(index)}
                aria-current={isActive ? "true" : undefined}
                className={`relative z-10 flex shrink-0 items-baseline gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] transition-colors duration-300 sm:px-3 ${
                  isActive ? "bg-vermilion/15 text-vermilion" : "text-ink-soft hover:text-ink"
                }`}
              >
                <span className="font-mono text-[10px] opacity-70">{String(index + 1).padStart(2, "0")}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
