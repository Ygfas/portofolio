import data from "@/data/site.json";

export default function SiteFooter() {
  const tahun = new Date().getFullYear();

  return (
    <footer className="relative pb-10">
      <div className="container-page">
        <div className="hairline" />
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="label">
            {data.profile.name} · {tahun}
          </p>
          <p className="label hidden md:block">Dibangun dengan Next.js · Three.js · GSAP · Lenis</p>
          <a href="#hero" className="label text-vermilion hover:underline hover:underline-offset-4">
            Kembali ke atas ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
