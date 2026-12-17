import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

export default function Keahlian() {
  return (
    <section id="keahlian" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="05" title="Keahlian" note="Alat, bukan identitas" />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {data.keahlian.map((group, index) => (
            <div
              key={group.group}
              className="glass p-6 md:p-8"
              data-reveal
              data-parallax={(index % 2 === 0 ? 0.2 : -0.2).toString()}
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <h3 className="label !text-vermilion">{group.group}</h3>
              <ul className="mt-4">
                {group.items.map((item, i) => (
                  <li key={item}>
                    {i > 0 ? <span className="hairline block" /> : null}
                    <span className="block py-2 text-[15px] text-ink-soft">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
