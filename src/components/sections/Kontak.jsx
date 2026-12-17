"use client";

import { useEffect, useState } from "react";
import { LuMail, LuGithub } from "react-icons/lu";
import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

export default function Kontak() {
  const [jam, setJam] = useState("");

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

  return (
    <section id="kontak" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="06" title="Kontak" note="Satu pesan sudah cukup" />
        <div className="glass p-8 md:p-12" data-reveal>
          <div className="grid grid-cols-12 items-end gap-6">
            <div className="col-span-12 md:col-span-8">
              <h2 className="display !text-[clamp(30px,4vw,58px)] text-ink">
                Ada yang perlu dibangun?
              </h2>
              <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-ink-soft">
                Ceritakan satu hal yang paling penting dulu. Saya balas dengan
                pertanyaan, bukan penawaran.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`mailto:${data.profile.email}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-paper-hi px-5 py-2.5 text-sm text-paper transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <LuMail aria-hidden="true" />
                  {data.profile.email}
                </a>
                <a
                  href={data.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-2.5 text-sm text-ink-soft transition-transform duration-300 hover:-translate-y-0.5"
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
      </div>
    </section>
  );
}
