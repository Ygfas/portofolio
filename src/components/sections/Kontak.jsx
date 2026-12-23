"use client";

import { useEffect, useRef, useState } from "react";
import { LuMail, LuGithub } from "react-icons/lu";
import SectionHead from "@/components/SectionHead";
import Tilt from "@/components/Tilt";
import data from "@/data/site.json";

export default function Kontak() {
  const [jam, setJam] = useState("");
  const videoRef = useRef(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    const tick = () => setJam(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  // Video hanya diputar saat section ini terlihat, dan tidak sama sekali kalau
  // pengguna minta reduced motion (poster statis sudah cukup).
  useEffect(() => {
    const el = videoRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="kontak" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="07" title="Kontak" note="Satu pesan sudah cukup" />
        <Tilt>
          <div className="glass relative overflow-hidden p-8 md:p-12" data-reveal="scale" data-parallax="0.14" data-parallax-x="0.05">
          <video
            ref={videoRef}
            src="/bg/loop.webm"
            poster="/bg/loop-poster.webp"
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40 grayscale"
          />
          <div className="pointer-events-none absolute inset-0 bg-paper/55" />
          <div className="relative grid grid-cols-12 items-end gap-6">
            <div className="col-span-12 md:col-span-8">
              <h2 className="display !text-[clamp(30px,4vw,58px)] text-ink">
                Ada yang perlu <span className="italic text-vermilion">dibangun?</span>
              </h2>
              <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-ink-soft">
                Ceritakan satu hal yang paling penting dulu. Saya balas dengan
                pertanyaan, bukan penawaran.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {data.profile.email ? (
                  <a
                    href={`mailto:${data.profile.email}`}
                    className="group inline-flex items-center gap-2 rounded-full bg-invert px-5 py-2.5 text-sm text-invert-ink transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <LuMail aria-hidden="true" />
                    {data.profile.email}
                  </a>
                ) : null}
                <a
                  href={data.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className={
                    data.profile.email
                      ? "inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-2.5 text-sm text-ink-soft transition-transform duration-300 hover:-translate-y-0.5"
                      : "inline-flex items-center gap-2 rounded-full bg-invert px-5 py-2.5 text-sm text-invert-ink transition-transform duration-300 hover:-translate-y-0.5"
                  }
                >
                  <LuGithub aria-hidden="true" />
                  GitHub
                </a>
              </div>
            </div>
            <div className="col-span-12 flex items-end justify-between gap-6 md:col-span-4 md:flex-col md:items-end">
              <span
                className="kanji grid h-14 w-14 place-items-center rounded-md bg-vermilion text-[22px] text-paper-hi"
                aria-hidden="true"
              >
                刃
              </span>
              <p className="label text-right">
                Waktu setempat — {jam || "--:--"}
              </p>
            </div>
          </div>
          </div>
        </Tilt>
      </div>
    </section>
  );
}
