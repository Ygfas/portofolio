import SectionHead from "@/components/SectionHead";

export default function Anatomi() {
  return (
    <section
      id="anatomi"
      className="relative min-h-[150vh] py-[clamp(88px,11vw,168px)]"
    >
      <div className="container-page">
        <SectionHead n="03" title="Anatomi" note="Satu bilah, satu sarung" />

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-5">
            <h2 className="display !text-[clamp(30px,4vw,58px)] text-ink" data-reveal>
              Pedang tidak dibaca sebagai{" "}
              <span className="italic text-vermilion">satu benda.</span>
            </h2>
            <p className="mt-6 max-w-[42ch] text-[15px] leading-relaxed text-ink-soft" data-reveal>
              Ia urutan: sarung, gagang, pelindung, bilah. Cara kerja saya sama —
              bagian yang tidak terlihat menentukan apakah sisanya terasa benar.
            </p>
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
