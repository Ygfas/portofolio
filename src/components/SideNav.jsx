"use client";

import { useEffect, useState } from "react";
import LineSidebar from "@/components/LineSidebar";

const ITEMS = [
  { id: "tentang", label: "Tentang" },
  { id: "manifesto", label: "Manifesto" },
  { id: "anatomi", label: "Anatomi" },
  { id: "karya", label: "Karya" },
  { id: "keahlian", label: "Keahlian" },
  { id: "proses", label: "Proses" },
  { id: "kontak", label: "Kontak" },
];

export default function SideNav() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const sections = ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = ITEMS.findIndex((item) => item.id === entry.target.id);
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
    const section = document.getElementById(ITEMS[index].id);
    if (!section) return;
    if (window.lenis) window.lenis.scrollTo(section, { duration: 1.2 });
    else section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav aria-label="Navigasi bagian" className="pointer-events-none fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 2xl:block">
      <div className="pointer-events-auto rounded-2xl bg-paper/60 px-3 py-2 backdrop-blur-md">
        <LineSidebar
          items={ITEMS.map((item) => item.label)}
          active={active}
          accentColor="#f4604c"
          textColor="#d8d3c9"
          markerColor="#5a5349"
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
