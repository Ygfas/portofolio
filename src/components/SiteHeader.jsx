import { LuGithub } from "react-icons/lu";
import data from "@/data/site.json";

export default function SiteHeader() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 pt-4">
      <div className="container-page">
        <div className="glass flex items-center justify-between gap-4 rounded-full py-2 pl-3 pr-4 md:pl-4 md:pr-5">
          <div className="flex shrink-0 items-center gap-2.5">
            <span
              lang="ja"
              aria-hidden="true"
              className="kanji hero-kanji grid h-8 w-8 place-items-center rounded-full bg-vermilion/15 text-[15px] leading-none text-vermilion ring-1 ring-vermilion/45"
            >
              刃
            </span>
            <span className="hero-name font-display text-[22px] leading-none tracking-[-0.02em]">
              YGFAS
            </span>
            <span className="label hidden lg:block">Interface &amp; motion</span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <a
              href={data.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="grid h-9 w-9 place-items-center rounded-full border border-glass-line text-ink-soft transition-transform duration-300 hover:-translate-y-0.5 hover:text-vermilion [&>svg]:h-[18px] [&>svg]:w-[18px]"
            >
              <LuGithub aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
