import { LuArrowUpRight, LuStar, LuGithub } from "react-icons/lu";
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
  SiHtml5,
  SiCss,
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
  HTML: SiHtml5,
  CSS: SiCss,
};

export default function Karya() {
  return (
    <section id="karya" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="04" title="Karya" note={`${data.karya.length} dari 16 repo publik`} />
        <ul className="flex flex-col">
          {data.karya.map((item, index) => (
            <li
              key={item.id}
              className="sticky mb-3 last:mb-0"
              style={{
                top: `calc(88px + ${index * 8}px)`,
                zIndex: index + 1,
                transitionDelay: `${index * 70}ms`,
              }}
              data-reveal
            >
              <article className="glass card-fx group relative flex min-h-[170px] items-center p-5 sm:p-7 md:min-h-[196px] md:p-9">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute inset-0 z-10 rounded-[18px]"
                  aria-label={`${item.title} — buka`}
                />

                <div className="flex items-start gap-5 md:gap-6">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[76px] w-[120px] shrink-0 rounded-xl border border-rule object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] sm:h-[116px] sm:w-[192px] md:h-[136px] md:w-[232px]"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex items-baseline gap-5">
                        <span className="label shrink-0 text-vermilion">{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <h3 className="text-[clamp(20px,2.4vw,30px)] font-medium tracking-tight text-ink transition-colors duration-500 group-hover:text-vermilion">
                            {item.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 max-w-[56ch] text-sm leading-relaxed text-ink-soft">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <LuArrowUpRight
                        className="shrink-0 text-vermilion transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:rotate-45"
                        aria-hidden="true"
                        size={20}
                      />
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <span className="label">
                        {item.role}
                      </span>
                      <span className="flex items-center gap-2.5 text-mist transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:gap-3.5">
                        {item.stack.map((tech) => {
                          const Icon = ICONS[tech];
                          return Icon ? <Icon key={tech} size={16} aria-label={tech} /> : null;
                        })}
                      </span>
                      {item.stars > 0 ? (
                        <span className="flex items-center gap-1.5 text-xs text-mist">
                          <LuStar aria-hidden="true" size={13} />
                          {item.stars}
                        </span>
                      ) : null}
                      {item.repo ? (
                        <a
                          href={item.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="relative z-20 inline-flex items-center gap-1.5 text-xs text-mist transition-colors hover:text-ink"
                        >
                          <LuGithub aria-hidden="true" size={14} />
                          Repo
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
