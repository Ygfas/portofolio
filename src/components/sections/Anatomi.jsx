import SectionHead from "@/components/SectionHead";
import ProgressRail from "@/components/ProgressRail";
import data from "@/data/site.json";

export default function Anatomi() {
  return (
    <section
      id="anatomi"
      className="relative min-h-[150vh] py-[clamp(88px,11vw,168px)]"
    >
      <div className="pointer-events-none absolute right-2 top-0 hidden h-full lg:block">
        <ProgressRail target="#anatomi" />
      </div>

      <div className="container-page">
        <SectionHead n="03" title="Anatomi" note="Enam bagian, satu bilah" />

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-5">
            <h2 className="display !text-[clamp(30px,4vw,58px)] text-ink" data-reveal>
              Pedang tidak dibaca sebagai{" "}
              <span className="italic text-vermilion">satu benda.</span>
            </h2>
            <p className="mt-6 max-w-[42ch] text-[15px] leading-relaxed text-ink-soft" data-reveal>
              Ia urutan: sarung, habaki, pelindung, gagang, kashira, bilah. Cara
              kerja saya sama — bagian yang tidak terlihat menentukan apakah
              sisanya terasa benar.
            </p>

            <ol className="mt-12 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {data.anatomi.map((part, index) => (
                <li
                  key={part.n}
                  className="group border-t border-ink/15 py-4"
                  data-reveal
                  data-parallax={(0.06 + index * 0.02).toFixed(2)}
                  style={{ transitionDelay: `${index * 60}ms` }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="label shrink-0 text-vermilion">{part.n}</span>
                    <span
                      lang="ja"
                      aria-hidden="true"
                      className="kanji text-[15px] text-mist transition-colors duration-700 group-hover:text-vermilion"
                    >
                      {part.kanji}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-[15px] font-medium tracking-tight text-ink transition-colors duration-700 group-hover:text-vermilion">
                    {part.name}
                  </h3>
                  <p className="mt-1 max-w-[34ch] text-[13px] leading-relaxed text-mist">
                    {part.note}
                  </p>
                </li>
              ))}
            </ol>

            <p className="label mt-10">Scroll untuk memisahkan</p>
          </div>

          <div className="col-span-12 md:col-span-7">
            <div
              className="glass mt-[38vh] max-w-[42ch] p-6 md:ml-auto md:mt-[52vh] md:p-8"
              data-reveal
              data-parallax="0.3"
            >
              <p className="label">Catatan</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Bilah dan sarung dipisah sebagai dua lapisan gambar yang berbeda,
                bukan satu model 3D. Efeknya: keduanya bisa punya kedalaman,
                kecepatan, dan rotasi sendiri saat halaman digulir.
              </p>
              <div className="hairline my-5" />
              <p className="label">Urutan baca</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Dari sarung ke bilah, bukan sebaliknya. Tiap bagian menjelaskan
                bagian berikutnya.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
