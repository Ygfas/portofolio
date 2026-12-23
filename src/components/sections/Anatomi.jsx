import SectionHead from "@/components/SectionHead";
import ProgressRail from "@/components/ProgressRail";
import ObjectField from "@/components/ObjectField";

const PRINSIP = [
  ["Ruang", "Jarak antar elemen menentukan apa yang dibaca lebih dulu."],
  ["Urutan", "Yang masuk belakangan terasa lebih penting daripada yang sudah ada."],
  ["Berat", "Gerakan cepat terasa ringan; gerakan tertinggal terasa punya massa."],
];

export default function Anatomi() {
  return (
    <section id="anatomi" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="pointer-events-none absolute right-2 top-0 hidden h-full lg:block">
        <ProgressRail target="#anatomi" />
      </div>

      <div className="container-page">
        <SectionHead n="03" title="Anatomi" note="Bentuk, ruang, urutan" />

        <div className="grid grid-cols-12 items-center gap-6">
          <div className="col-span-12 md:col-span-5">
            <h2 className="display !text-[clamp(30px,4vw,58px)] text-ink" data-reveal>
              Tiap halaman punya{" "}
              <span className="italic text-vermilion">anatomi.</span>
            </h2>
            <p className="mt-6 max-w-[42ch] text-[15px] leading-relaxed text-ink-soft" data-reveal>
              Ruang, urutan, dan satu hal yang benar-benar bergerak. Bentuk di
              sebelah bukan produk — ia contoh cara saya memakai 3D: menjelaskan
              kedalaman, bukan memamerkan model.
            </p>

            <dl className="mt-10 space-y-4">
              {PRINSIP.map(([judul, isi], index) => (
                <div
                  key={judul}
                  className="border-t border-ink/15 pt-3"
                  data-reveal={index % 2 === 0 ? "left" : "right"}
                  data-parallax={(0.06 + index * 0.04).toFixed(2)}
                  data-parallax-x={(index % 2 === 0 ? 0.04 : -0.04).toFixed(2)}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <dt className="label text-vermilion">{judul}</dt>
                  <dd className="mt-1 max-w-[38ch] text-[13px] leading-relaxed text-ink-soft">
                    {isi}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="col-span-12 md:col-span-7">
            <div
              className="glass relative mt-10 h-[clamp(380px,52vh,560px)] w-full overflow-hidden p-5 md:mt-0 md:p-6"
              data-parallax="0.12"
              data-parallax-x="-0.05"
            >
              <div className="relative h-full w-full">
                <ObjectField />
                <span className="label pointer-events-none absolute left-0 top-0">
                  06 bentuk · bergerak mengikuti scroll
                </span>
                <span className="label pointer-events-none absolute bottom-0 right-0">
                  three.js
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
