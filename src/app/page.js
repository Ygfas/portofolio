import Hero from "@/components/sections/Hero";
import Anatomi from "@/components/sections/Anatomi";
import ScrollFX from "@/components/ScrollFX";

export default function Page() {
  return (
    <>
      <ScrollFX />
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper-hi"
      >
        Lewati ke konten
      </a>
      <main id="konten">
        <Hero />
        <Anatomi />
      </main>
    </>
  );
}
