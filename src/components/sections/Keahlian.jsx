import { LuGauge, LuPenTool, LuWaves } from "react-icons/lu";
import {
  SiCss,
  SiExpo,
  SiFigma,
  SiGit,
  SiGreensock,
  SiNextdotjs,
  SiReact,
  SiSvg,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
  SiVercel,
  SiWebgl,
} from "react-icons/si";
import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

const ICONS = {
  "Next.js": SiNextdotjs,
  React: SiReact,
  Tailwind: SiTailwindcss,
  TypeScript: SiTypescript,
  GSAP: SiGreensock,
  Lenis: LuWaves,
  "Three.js": SiThreedotjs,
  "CSS transitions": SiCss,
  "SVG & canvas": SiSvg,
  WebGL: SiWebgl,
  "Performance budget": LuGauge,
  Git: SiGit,
  Vercel: SiVercel,
  Expo: SiExpo,
  Figma: SiFigma,
};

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
              data-reveal={index % 2 === 0 ? "left" : "right"}
              data-parallax={(index % 2 === 0 ? 0.08 : -0.08).toString()}
              data-parallax-x={(index % 2 === 0 ? 0.06 : -0.06).toString()}
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <h3 className="label !text-vermilion">{group.group}</h3>
              <ul className="mt-4">
                {group.items.map((item, i) => (
                  <li key={item}>
                    {i > 0 ? <span className="hairline block" /> : null}
                    {(() => {
                      const Icon = ICONS[item] || LuPenTool;
                      return (
                        <span className="group/item flex items-center gap-3 py-2 text-[15px] text-ink-soft transition-colors duration-300 hover:text-ink">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-glass-line bg-glass text-vermilion transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/item:-translate-y-0.5 group-hover/item:scale-110 group-hover/item:rotate-6 [&>svg]:h-[15px] [&>svg]:w-[15px]">
                            <Icon aria-hidden="true" />
                          </span>
                          <span>{item}</span>
                        </span>
                      );
                    })()}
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
