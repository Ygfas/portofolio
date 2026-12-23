import SectionHead from "@/components/SectionHead";
import SplitWords from "@/components/SplitWords";
import data from "@/data/site.json";

export default function Manifesto() {
  return (
    <section id="manifesto" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="02" title="Manifesto" note="Kenapa halaman ini bergerak" noteBig />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-9">
            <blockquote
              className="glass manifesto-panel p-8 md:p-12"
              data-reveal="scale"
              data-parallax="0.14"
              data-parallax-x="0.05"
            >
              <SplitWords
                as="p"
                className="display !text-[clamp(26px,3.4vw,46px)] !leading-[1.18] text-ink"
                text={data.manifesto}
                stagger={0.045}
                fill
              />
            </blockquote>
          </div>
          <aside
            className="col-span-12 md:col-span-3 md:pt-6"
            data-reveal="right"
            data-parallax="-0.08"
            data-parallax-x="-0.06"
          >
            <p className="label mb-3 !text-vermilion">Catatan</p>
            <p className="text-sm leading-relaxed text-ink-soft">
              Setiap animasi di sini punya tugas: menjelaskan kedalaman, urutan, atau
              sebab. Kalau tidak, ia dihapus.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
