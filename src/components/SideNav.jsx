"use client";

import { useEffect, useState } from "react";
import { SECTIONS } from "@/lib/sections.mjs";
import LineSidebar from "@/components/LineSidebar";

export default function SideNav() {
  const [active, setActive] = useState(null);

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

  const goTo = (index) => {
    const section = document.getElementById(SECTIONS[index].id);
    if (!section) return;
    if (window.lenis) window.lenis.scrollTo(section, { duration: 1.2 });
    else section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav aria-label="Navigasi bagian" className="pointer-events-none fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 2xl:block">
      <div className="pointer-events-auto rounded-2xl bg-paper/60 px-3 py-2 backdrop-blur-md">
        <LineSidebar
          items={SECTIONS.map((item) => item.label)}
          active={active}
          accentColor="var(--color-vermilion)"
          textColor="var(--color-ink-soft)"
          markerColor="var(--color-rule)"
          markerLength={24}
          markerGap={8}
          maxShift={8}
          itemGap={13}
          fontSize={0.75}
          proximityRadius={80}
          smoothing={120}
          onItemClick={(index) => goTo(index)}
        />
      </div>
    </nav>
  );
}
