const ITEMS = [
  "Next.js",
  "React",
  "Three.js",
  "GSAP",
  "Lenis",
  "Expo",
  "TypeScript",
  "Tailwind",
  "WebGL",
  "Performance budget",
];

export default function Strip() {
  return (
    <section aria-hidden="true" className="relative overflow-hidden border-y border-ink/10 py-4">
      <div className="marquee flex w-max gap-10">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-10">
            {ITEMS.map((item) => (
              <span key={copy + item} className="label whitespace-nowrap">
                {item}
                <span className="ml-10 text-vermilion">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
