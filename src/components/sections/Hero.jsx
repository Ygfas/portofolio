"use client";

import { LuArrowUpRight } from "react-icons/lu";
import data from "@/data/site.json";

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pb-16 pt-28"
    >
      <div className="container-page">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-4" data-reveal>
            <span className="section-title-n">
              <span aria-hidden="true" className="pulse-dot" />
              Portfolio
            </span>
            <span
              lang="ja"
              aria-hidden="true"
              className="hero-kanji kanji text-[15px] text-vermilion"
            >
              刃
            </span>
          </div>

          <h1
            className="hero-giant mt-5"
            data-reveal
            style={{ transitionDelay: "90ms" }}
          >
            <span className="hero-name">YGFAS</span>
          </h1>
          <p
            className="hero-tagline mt-1"
            data-reveal="blur"
            style={{ transitionDelay: "150ms" }}
          >
            interface &amp; motion
          </p>

          <p className="label mt-8" data-reveal style={{ transitionDelay: "210ms" }}>
            Yogi Firmansyah — {data.profile.place}
          </p>
          <p
            className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-ink-soft"
            data-reveal
            style={{ transitionDelay: "270ms" }}
          >
            {data.profile.role}. Saya membangun halaman yang tenang: jarak
            yang benar, gerakan yang punya alasan, dan detail yang bisa saya
            jelaskan enam bulan kemudian.
          </p>

          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-4"
            data-reveal
            style={{ transitionDelay: "330ms" }}
          >
            <a
              href="#karya"
              className="liquid-btn group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm"
            >
              Lihat karya
              <LuArrowUpRight
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
            <a
              href="#kontak"
              className="text-sm text-ink-soft underline decoration-vermilion/40 underline-offset-4 hover:decoration-vermilion"
            >
              Mulai percakapan
            </a>
          </div>

          <p className="label mt-12" data-reveal style={{ transitionDelay: "400ms" }}>
            Scroll — bilah keluar dari sarungnya
          </p>
        </div>
      </div>
    </section>
  );
}
