import Hero from "@/components/sections/Hero";
import SiteHeader from "@/components/SiteHeader";
import Tentang from "@/components/sections/Tentang";
import Manifesto from "@/components/sections/Manifesto";
import Anatomi from "@/components/sections/Anatomi";
import Karya from "@/components/sections/Karya";
import Keahlian from "@/components/sections/Keahlian";
import Proses from "@/components/sections/Proses";
import Kontak from "@/components/sections/Kontak";
import SiteFooter from "@/components/SiteFooter";
import Strip from "@/components/Strip";
import ScrollFX from "@/components/ScrollFX";
import GradualBlur from "@/components/GradualBlur";

export default function Page() {
  return (
    <>
      <ScrollFX />
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-invert focus:px-4 focus:py-2 focus:text-sm focus:text-invert-ink"
      >
        Lewati ke konten
      </a>
      <SiteHeader />
      <main id="konten" tabIndex={-1} className="outline-none">
        <Hero />
        <Tentang />
        <Manifesto />
        <Anatomi />
        <Karya />
        <Strip />
        <Keahlian />
        <Proses />
        <Kontak />
        <SiteFooter />
      </main>
      <GradualBlur
        position="bottom"
        target="page"
        height="8rem"
        strength={2.2}
        layers={8}
        zIndex={20}
      />
    </>
  );
}
