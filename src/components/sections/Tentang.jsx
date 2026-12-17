import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

export default function Tentang() {
  const { tentang } = data;

  return (
    <section id="tentang" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="01" title="Tentang" note="Siapa yang menulis halaman ini" />

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-7">
            <h2
              className="display !text-[clamp(30px,4vw,58px)] text-ink"
              data-reveal
            >
              {tentang.lead}
            </h2>
            <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-ink-soft" data-reveal>
              {tentang.p1}
            </p>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-ink-soft" data-reveal>
              {tentang.p2}
            </p>
            <a
              href={data.links.github}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-2 text-sm text-ink-soft underline decoration-vermilion/40 underline-offset-4 transition-colors hover:text-ink hover:decoration-vermilion"
            >
              Semua proyek di GitHub
            </a>
          </div>

          <div className="col-span-12 md:col-span-5 md:pl-6">
            <div className="glass p-6 md:p-8" data-reveal data-parallax="0.16">
              <p className="label">Data singkat</p>
              <dl className="mt-4">
                {tentang.fakta.map((item, i) => (
                  <div key={item.label}>
                    {i > 0 ? <span className="hairline block" /> : null}
                    <div className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="label !text-mist">{item.label}</dt>
                      <dd className="text-right text-sm text-ink">{item.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
