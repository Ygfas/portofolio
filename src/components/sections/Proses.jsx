import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

export default function Proses() {
  return (
    <section id="proses" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="06" title="Proses" note="Tiga langkah, tidak lebih" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {data.proses.map((step, index) => (
            <div
              key={step.n}
              data-reveal={index % 2 === 0 ? "left" : "right"}
              data-parallax="0.12"
              data-parallax-x={(index % 2 === 0 ? 0.05 : -0.05).toString()}
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <div className="hairline" />
              <p className="display !text-[clamp(34px,4vw,64px)] !leading-[1.1] italic text-vermilion">
                {step.n}
              </p>
              <h3 className="mt-4 text-lg font-medium tracking-tight text-ink">{step.title}</h3>
              <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
