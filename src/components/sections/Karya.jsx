import { LuArrowUpRight } from "react-icons/lu";
import {
  SiNextdotjs,
  SiReact,
  SiThreedotjs,
  SiGreensock,
  SiVercel,
  SiExpo,
  SiVite,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

const ICONS = {
  "Next.js": SiNextdotjs,
  React: SiReact,
  "Three.js": SiThreedotjs,
  GSAP: SiGreensock,
  Vercel: SiVercel,
  Expo: SiExpo,
  "React Native": SiReact,
  Vite: SiVite,
  Tailwind: SiTailwindcss,
  TypeScript: SiTypescript,
};

export default function Karya() {
  return (
    <section id="karya" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="03" title="Karya" note="Dipilih, bukan semuanya" />
        <ul className="flex flex-col gap-3">
          {data.karya.map((item, index) => (
            <li key={item.id} data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
              <a
                href={item.url}
                className="glass group flex flex-col gap-4 p-6 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 md:flex-row md:items-center md:justify-between md:p-8"
              >
                <div className="flex items-baseline gap-5">
                  <span className="label shrink-0">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[clamp(20px,2.4vw,30px)] font-medium tracking-tight text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-mist">
                      {item.role} · {item.year}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                  <span className="flex items-center gap-2 text-mist">
                    {item.stack.map((tech) => {
                      const Icon = ICONS[tech];
                      return Icon ? <Icon key={tech} size={16} aria-label={tech} /> : null;
                    })}
                  </span>
                  <LuArrowUpRight
                    className="text-vermilion transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                    aria-hidden="true"
                    size={20}
                  />
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
