"use client";

import { LuArrowUpRight } from "react-icons/lu";
import data from "@/data/site.json";

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-center pb-16 pt-24"
    >
      <div className="container-page">
        <div className="grid grid-cols-12 items-end gap-6">
          <div className="col-span-12 md:col-span-7 lg:col-span-6">
            {/* panel kertas: teks ink selalu terbaca, juga di atas area gelap aset */}
            <div className="glass p-6 md:p-10">
              <div className="flex items-center justify-between gap-4" data-reveal>
                <span className="section-title-n shrink-0">
                  <span aria-hidden="true" className="pulse-dot" />
                  Portfolio
                </span>
                <span aria-hidden="true" className="section-accent hidden flex-1 sm:block" />
                <span
                  lang="ja"
                  aria-hidden="true"
                  className="hero-kanji kanji shrink-0 text-[15px] text-vermilion"
                >
                  刃
                </span>
              </div>
              <h1 className="display mt-5 text-ink" data-reveal style={{ transitionDelay: "90ms" }}>
                <span className="hero-name">YGFAS</span>
                <span className="block italic text-vermilion">
                  interface &amp; motion
                </span>
              </h1>
              <p className="label mt-5" data-reveal style={{ transitionDelay: "160ms" }}>
                Yogi Firmansyah — {data.profile.place}
              </p>
              <p
                className="mt-6 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft"
                data-reveal
                style={{ transitionDelay: "220ms" }}
              >
                {data.profile.role}. Saya membangun halaman yang tenang: jarak
                yang benar, gerakan yang punya alasan, dan detail yang bisa saya
                jelaskan enam bulan kemudian.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4" data-reveal style={{ transitionDelay: "300ms" }}>
                <a
                  href="#karya"
                  className="group inline-flex items-center gap-2 rounded-full bg-invert px-6 py-3 text-sm text-invert-ink transition-transform duration-300 hover:-translate-y-0.5"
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
            </div>
          </div>

          <div className="col-span-12 flex justify-end md:col-span-5 md:pb-2 lg:col-span-6">
            <p className="label max-w-[24ch] text-right">
              Scroll — bilah keluar dari sarungnya
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
