"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/lib/sections.mjs";
import AnimatedThemeToggler from "@/components/AnimatedThemeToggler";

export default function FloatingNav() {
  const [active, setActive] = useState(null);
  const [shown, setShown] = useState(false);
  const pillRef = useRef(null);
  const indicatorRef = useRef(null);
  const btnRefs = useRef([]);

  // Indikator pill aktif meluncur ke tombol yang sedang aktif.
  useEffect(() => {
    const pill = pillRef.current;
    const indicator = indicatorRef.current;
    if (!pill || !indicator) return;
    const place = () => {
      const btn = btnRefs.current[active];
      if (!btn) {
        indicator.style.opacity = "0";
        return;
      }
      indicator.style.opacity = "1";
      indicator.style.width = `${btn.offsetWidth}px`;
      indicator.style.height = `${btn.offsetHeight}px`;
      indicator.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(pill);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [active, shown]);

  // Sembunyi selama hero masih di layar supaya pill tidak menutupi CTA hero;
  // muncul setelah 55% viewport pertama sudah lewat (hero boleh lebih tinggi
  // dari viewport di layar sempit).
  useEffect(() => {
    const hero = document.getElementById("hero");
    const onScroll = () => {
      const vh = window.innerHeight;
      const passed = hero ? hero.getBoundingClientRect().bottom <= vh * 0.45 : window.scrollY > 0.55 * vh;
      setShown(passed);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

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

  // "liquid": koordinat pointer ditulis ke CSS var; opacity diatur CSS :hover,
  // jadi tidak ada state yang bisa "nyangkut" saat pointer keluar.
  const onPointerMove = (event) => {
    const pill = pillRef.current;
    if (!pill) return;
    const rect = pill.getBoundingClientRect();
    pill.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    pill.style.setProperty("--my", `${event.clientY - rect.top}px`);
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
      aria-hidden={!shown}
      inert={!shown}
      className={`fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 transition-[translate,opacity] duration-500 ease-out md:bottom-6 ${
        shown ? "" : "pointer-events-none translate-y-[140%] opacity-0"
      }`}
    >
      <div className="flex max-w-full items-center gap-2">
        <AnimatedThemeToggler
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-glass-line bg-glass text-ink backdrop-blur-xl transition-transform duration-300 hover:-translate-y-0.5 [&>svg]:h-5 [&>svg]:w-5"
          duration={450}
        />

        <div
          ref={pillRef}
          onPointerMove={onPointerMove}
          className="nav-pill relative flex items-center gap-0.5 overflow-x-auto rounded-full border border-glass-line bg-glass p-1.5 backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <span aria-hidden="true" className="nav-pill-active" ref={indicatorRef} />
          <span aria-hidden="true" className="nav-liquid" />

          {SECTIONS.map((item, index) => {
            const isActive = active === index;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[index] = el;
                }}
                type="button"
                onClick={() => goTo(index)}
                aria-current={isActive ? "true" : undefined}
                className={`relative z-10 flex shrink-0 items-baseline gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] transition-colors duration-300 sm:px-3 ${
                  isActive ? "text-vermilion" : "text-ink-soft hover:text-ink"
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
