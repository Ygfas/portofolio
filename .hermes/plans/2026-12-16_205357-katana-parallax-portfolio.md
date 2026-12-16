# Plan — Portfolio "KATANA": background parallax 6-layer + pedang 3D yang terpisah saat scroll

Tanggal: 2026-12-16 20:53 · Repo: `D:\Coding\next\my-po` · Branch `main` @ `d9d6c5c`
Aset baru (belum di-commit): `parallax_background_layers/`, `parallax_background_layers.zip`, `gemini_generated_video.mp4`

## Goal

Satu halaman portfolio cinematic: latar Ukiyo-e 6 layer (aset user) hidup sebagai scene three.js dengan kedalaman nyata, pedang katana prosedural yang keluar dari sarungnya di hero lalu terpecah jadi 6 bagian saat section anatomi, semua gerakan dijalankan satu Lenis + satu GSAP ticker, teks tetap HTML yang mudah dibaca di atas glass paper.

## Konteks / asumsi (sudah diverifikasi)

- **Aset latar (user)**: `parallax_background_layers/parallax_layers/` — 6 file 1455×672 + `layers_config.json` berisi `speed`: sky 0.05, mountains 0.2, pagoda 0.4, foliage 0.6, left tree 0.8, foreground rocks 1.0. `layer_01_*.png` sebenarnya **JPEG tanpa alpha** (sudah dicek dengan `file`), layer 02–06 RGBA (alpha opaque 18–38%).
- **Palet asli dari aset** (diukur dengan Pillow, bukan dikira-kira): langit amber `#C8B7A8`–`#D1C7B8`, ink `#1A1A1A`–`#2B2B2B`, abu gunung `#666`–`#7A7A7A`, aksen vermilion `#D90000`. Komposisi: kosong untuk headline di **kiri-atas langit**; pagoda di kanan.
- **Ukuran web setelah dikonversi** (dites dengan sharp 0.34.5): 1455px WebP q82 = **507 KB total untuk 6 layer**; 1100px q78 = **325 KB**. Asal PNG 8.1 MB. Ini yang dipakai, bukan PNG.
- **Tools tersedia**: `sharp` (di `node_modules`, dipakai Next), `ffmpeg 9.0`, `react-icons` (set `lu` + `si`, sudah dicek: `SiNextdotjs`, `SiThreedotjs`, `SiGreensock`, `SiVercel`, `SiGithub`, `LuArrowUpRight`, `LuMail`, `LuClock` semua ada), `three@0.187`, `gsap@3.15`, `lenis@1.3`, `motion@15`, Tailwind v4, `reactCompiler: true`, Node v26 (`node:test` gratis).
- **Keputusan user**: pedang prosedural (tanpa .glb), tema glass, tanpa gradient di UI, ikon dari react-icons, warna mengikuti bg.
- **Referensi yang sudah diteardown** (pola diambil, kode tidak dicopy):
  - `hagane-handforged-katana-web.vercel.app` — katana prosedural dari raw `BufferGeometry` (blade/habaki/tsuba/tsuka/saya), unsheathing mengandalkan depth occlusion (bukan clipping plane), label anatomi di-anchor ke posisi 3D, palet sumi/kinari/shu + tipografi Mincho. Ini referensi terdekat.
  - `github.com/BWizard06/Ronin` — satu renderer untuk model + scenery, katana terpisah lalu kembali, HTML fallback + reduced-motion.
  - `github.com/Omkar210404/PC-Build-Portfolio` — exploded parts di-scrub satu timeline per scroll, label di part.
  - Kalau butuh teardown lebih dalam (network, shader, urutan event): `tool_search` → `mcp__rea__inspect_web_page` / `capture_web_screenshot` / `observe_web_session` pada situs HAGANE.
- **Deviasi standar yang disengaja**: TDD dipakai untuk semua matematika (scroll, un/sheath, explode, resize/cover) dengan `node:test`. Bagian WebGL/visual tidak bisa di-assert headless tanpa dependency baru → verifikasinya screenshot + pengukuran DOM (`browser_exec`), sesuai `references/visual-verification.md`. Jangan tambah Vitest/Playwright: bukan kebutuhan sekarang.

## Arsitektur

Satu canvas WebGL fixed `-z-10` menggambar **6 plane bertekstur di z berbeda** + **satu katana prosedural di antara layer 5 dan 6** (jadi batu foreground benar-benar menutupi bilah = kedalaman nyata). Kamera dolly saat scroll menghasilkan parallax proporsional per kedalaman tanpa satu pun loop tambahan: Lenis menggerakkan scroll, `gsap.ticker` yang sama menjalankan `lenis.raf` + render scene. Semua teks adalah HTML di atas canvas; bagian yang berisiko rendah kontras duduk di panel "paper glass".

Alur scroll:
1. `#hero` (100svh) — katana terpasang, bilah mulai keluar dari sarung (unsheathe 0→1).
2. `#manifesto` — teks reveal, kamera maju pelan.
3. `#anatomi` (150vh) — bilah keluar penuh lalu **terpecah 6 bagian** dengan label 3D→DOM.
4. `#karya` / `#keahlian` / `#proses` — panel kertas, parallax ringan.
5. `#kontak` — katana merapat kembali, mendarat di kanan-bawah.

## Bahasa desain (jangan improvisasi)

- Token: ink `#17130E`, ink-soft `#3A342C`, paper `#F1E9DA`, paper-hi `#FAF5EC`, mist `#6E6558`, vermilion `#B3261E` (aksen tunggal; kontras di paper 5.6:1), sun `#D0342C` hanya untuk elemen dekoratif besar.
- **Tanpa gradient di UI.** Satu-satunya gradien adalah skylight aset bg dan blob blur di belakang panel (dekorasi, bukan chrome).
- Tipografi: display **Instrument Serif** (400 + italic, via `next/font/google`), body **Geist Sans** (sudah ada), label **Geist Mono** uppercase 11px/0.18em. Dekorasi kanji pakai stack sistem (`"Yu Gothic","Hiragino Sans","Noto Sans JP",Meiryo,sans-serif`) + `lang="ja"` + `aria-hidden="true"` — **jangan** minta subset `japanese` di next/font, build gagal.
- Skala: display `clamp(44px, 8vw, 128px)` line-height .92 tracking -0.035em; subhead `clamp(18px,2vw,24px)`; body 16/1.65; label 11px.
- Grid: max 1180px, gutter 24/40px, section padding `clamp(88px,11vw,168px)`. Hero memakai 12 kolom, headline 7 kolom kiri.
- Glass: `background: rgba(250,245,236,.72); backdrop-filter: blur(14px) saturate(1.05); border: 1px solid rgba(23,19,14,.10); border-radius: 18px; box-shadow: 0 24px 60px -32px rgba(23,19,14,.45)`.
- Ikon: `react-icons/lu` untuk UI (arrow, mail, clock), `react-icons/si` untuk logo stack. Ukuran 16–20px, warna `currentColor`, tidak pernah gradient.
- Aturan kontras yang tidak boleh dilanggar: **teks berwarna ink hanya boleh di atas (a) panel paper glass, atau (b) area langit amber kanan-atas**. Di atas area gelap (batu/pagoda) wajib panel.
- Anatomi jadi motif struktur: setiap section dibuka `label + nomor + hairline` (mis. `02 / MANIFESTO`) — itu yang bikin halaman tidak monoton.

---

## M0 — Aset + fondasi

### T0.1 Bersihkan & amankan aset
Perintah (jalankan berurutan, cek output):
```bash
cd /d/Coding/next/my-po
mkdir -p assets-src && mv parallax_background_layers assets-src/parallax && rm -f parallax_background_layers.zip
ls assets-src/parallax/parallax_layers   # harus 7 file: 6 png + layers_config.json
```
Lalu tambahkan ke `.gitignore` di akhir file: `assets-src/`, `*.mp4`.
Commit: `git add -A && git commit -m "chore(m0): simpan aset sumber bg, keluarkan dari build"`

### T0.2 Konversi aset → WebP + still fallback
`scripts/prep-bg.mjs`:
```js
import sharp from "sharp";
import { mkdir, readFile, stat } from "node:fs/promises";

const SRC = "assets-src/parallax/parallax_layers";
const OUT = "public/bg";
const LAYERS = [
  ["layer-01-sky", "layer_01_background_sky_sun.png"],
  ["layer-02-mountains", "layer_02_distant_mountains.png"],
  ["layer-03-pagoda", "layer_03_pagoda_architecture.png"],
  ["layer-04-foliage", "layer_04_midground_foliage.png"],
  ["layer-05-tree", "layer_05_foreground_left_tree.png"],
  ["layer-06-rocks", "layer_06_immediate_foreground_rocks_stream.png"],
];
const SIZES = [
  { w: 1455, q: 82 },
  { w: 1100, q: 78 },
];

await mkdir(OUT, { recursive: true });
let total = { 1455: 0, 1100: 0 };

for (const { w, q } of SIZES) {
  for (const [name, file] of LAYERS) {
    const out = `${OUT}/${name}-${w}.webp`;
    await sharp(`${SRC}/${file}`).resize({ width: w }).webp({ quality: q, effort: 5 }).toFile(out);
    total[w] += (await stat(out)).size;
    console.log(name, w, Math.round((await stat(out)).size / 1024) + "KB");
  }
  // still komposit (fallback tanpa WebGL): tumpuk semua layer 02..06 di atas 01
  const base = await sharp(`${SRC}/${LAYERS[0][1]}`).resize({ width: w }).toBuffer();
  const overlays = [];
  for (const [, file] of LAYERS.slice(1)) {
    overlays.push({ input: await sharp(`${SRC}/${file}`).resize({ width: w }).png().toBuffer() });
  }
  const still = await sharp(base).composite(overlays).webp({ quality: 80 }).toBuffer();
  await sharp(still).toFile(`${OUT}/scene-still-${w}.webp`);
  total[w] += still.length;
  console.log("scene-still", w, Math.round(still.length / 1024) + "KB");
}

const cfg = JSON.parse(await readFile(`${SRC}/layers_config.json`, "utf8"));
console.log("config speeds:", cfg.layers.map((l) => l.speed).join(", "));
console.log("TOTAL 1455:", Math.round(total[1455] / 1024) + "KB", "| 1100:", Math.round(total[1100] / 1024) + "KB");
```
Tambah script: `"prep:bg": "node scripts/prep-bg.mjs"`.

Verifikasi:
```bash
npm run prep:bg        # TOTAL 1455: 507KB-ish | 1100: 325KB-ish (+ still, total < 700KB)
ls public/bg           # 14 file webp (6 layer ×2 ukuran + 2 still)
```
Commit: `git add -A && git commit -m "feat(m0): optimasi bg layer ke webp + still fallback"`

### T0.3 Matematika murni + test (TDD: tulis test dulu, jalankan, harus GAGAL, baru implementasi)
`tests/scroll.test.mjs` (tulis dulu):
```js
import test from "node:test";
import assert from "node:assert/strict";
import { clamp01, scrollProgress, easeInOutCubic, pointerTilt, coverScale } from "../src/lib/scroll.mjs";

test("clamp01", () => {
  assert.equal(clamp01(-2), 0);
  assert.equal(clamp01(0.4), 0.4);
  assert.equal(clamp01(9), 1);
});
test("scrollProgress: atas 0, dasar 1, jepit", () => {
  assert.equal(scrollProgress({ scrollY: 0, viewportH: 800, docH: 3000 }), 0);
  assert.equal(scrollProgress({ scrollY: 2200, viewportH: 800, docH: 3000 }), 1);
  assert.equal(scrollProgress({ scrollY: 9999, viewportH: 800, docH: 3000 }), 1);
  assert.equal(scrollProgress({ scrollY: -40, viewportH: 800, docH: 3000 }), 0);
});
test("doc lebih pendek dari viewport tidak NaN", () => {
  assert.equal(scrollProgress({ scrollY: 0, viewportH: 1200, docH: 900 }), 0);
});
test("easeInOutCubic monoton & simetris", () => {
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.ok(easeInOutCubic(0.75) > easeInOutCubic(0.5));
});
test("pointerTilt dijepit", () => {
  assert.equal(pointerTilt(5, 0.1), 0.1);
  assert.equal(pointerTilt(-5, 0.1), -0.1);
});
test("coverScale selalu menutup viewport (tidak ada celah)", () => {
  const wide = coverScale({ visW: 1600, visH: 900, aspect: 2.165 });
  const tall = coverScale({ visW: 390, visH: 900, aspect: 2.165 });
  assert.ok(wide.w >= 1600 && wide.h >= 900);
  assert.ok(tall.w >= 390 && tall.h >= 900);
});
```
`npm run test` → **expected: gagal** (`Cannot find module ../src/lib/scroll.mjs`). Baru tulis implementasi `src/lib/scroll.mjs`:
```js
export function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

export function scrollProgress({ scrollY, viewportH, docH }) {
  const max = docH - viewportH;
  if (!Number.isFinite(max) || max <= 0) return 0;
  return clamp01(scrollY / max);
}

export function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

export function pointerTilt(pointer, amount = 0.12) {
  return Math.min(1, Math.max(-1, pointer)) * amount;
}

/** Ukuran plane (unit world) supaya texture aspect tertentu selalu menutup viewport. */
export function coverScale({ visW, visH, aspect, overscan = 1.25 }) {
  const h = Math.max(visH, visW / aspect) * overscan;
  return { w: h * aspect, h };
}

/** Jarak z → tinggi viewport terlihat (fov dalam derajat). */
export function visibleHeight(distance, fovDeg) {
  return 2 * distance * Math.tan((fovDeg * Math.PI) / 360);
}
```
Tambah `"test": "node --test tests"` di `package.json`.
Verifikasi: `npm run test` → `# pass 6` `# fail 0`.
Commit: `git add -A && git commit -m "feat(m0): scroll math + tests"`

### T0.4 Token, font, dan shell
`src/app/globals.css` — ganti total:
```css
@import "tailwindcss";

@theme inline {
  --color-ink: #17130e;
  --color-ink-soft: #3a342c;
  --color-paper: #f1e9da;
  --color-paper-hi: #faf5ec;
  --color-mist: #6e6558;
  --color-vermilion: #b3261e;
  --color-sun: #d0342c;
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
  --font-display: var(--font-instrument);
}

@layer base {
  html { background: #c8b7a8; }               /* warna langit: tidak pernah ada flash putih */
  body { background: transparent; color: var(--color-ink); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; overflow-x: hidden; }
  ::selection { background: var(--color-vermilion); color: var(--color-paper-hi); }
  :focus-visible { outline: 2px solid var(--color-vermilion); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
  }
}

@layer components {
  .container-page { width: 100%; max-width: 1180px; margin-inline: auto; padding-inline: 24px; }
  @media (min-width: 1024px) { .container-page { padding-inline: 40px; } }
  .label { font-family: var(--font-mono); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--color-mist); }
  .display { font-family: var(--font-display); font-weight: 400; font-size: clamp(44px, 8vw, 128px); line-height: .92; letter-spacing: -.035em; }
  .glass { background: rgba(250, 245, 236, .72); backdrop-filter: blur(14px) saturate(1.05); -webkit-backdrop-filter: blur(14px) saturate(1.05); border: 1px solid rgba(23, 19, 14, .10); border-radius: 18px; box-shadow: 0 24px 60px -32px rgba(23, 19, 14, .45); }
  .hairline { height: 1px; background: rgba(23, 19, 14, .14); }
  .kanji { font-family: "Yu Gothic", "Hiragino Sans", "Noto Sans JP", Meiryo, sans-serif; }
  [data-reveal] { opacity: 0; translate: 0 18px; transition: opacity .7s cubic-bezier(.22,1,.36,1), translate .7s cubic-bezier(.22,1,.36,1); }
  [data-reveal].is-in { opacity: 1; translate: 0 0; }
}
```
`src/app/layout.js`:
```jsx
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import Scene from "@/components/scene/Scene";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata = {
  title: "Yogi Firmansyah — Interface & Motion",
  description: "Portfolio frontend: antarmuka, gerakan, dan detail yang bisa dipertanggungjawabkan.",
  openGraph: { title: "Yogi Firmansyah — Interface & Motion", type: "website", locale: "id_ID" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} ${instrument.variable} antialiased`}>
      <body>
        <SmoothScroll />
        <Scene />
        <div className="relative z-0">{children}</div>
      </body>
    </html>
  );
}
```
Verifikasi: `npm run build` → `✓ Compiled successfully`. `npm run dev` + console DevTools tanpa error font.
Commit: `git commit -am "feat(m0): tokens, fonts, shell"`

### T0.5 Smooth scroll (satu ticker)
`src/components/SmoothScroll.jsx`:
```jsx
"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ScrollTrigger.refresh();
      return;
    }
    const lenis = new Lenis({ lerp: 0.1, touchMultiplier: 1.2 });
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.removeEventListener("load", refresh);
    };
  }, []);
  return null;
}
```

---

## M1 — Scene latar 6 layer (kedalaman asli)

`src/components/scene/Scene.jsx` — satu file, satu renderer, satu ticker. Ini versi M1 (bg dulu; katana masuk M2, lihat blok `Katana` yang sudah disiapkan sebagai fungsi terpisah di bawah):

```jsx
"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clamp01, coverScale, visibleHeight } from "@/lib/scroll.mjs";

const FOV = 45;
const CAM_Z = 16;
const BG = [
  { id: "layer-01-sky", z: -26 },
  { id: "layer-02-mountains", z: -20 },
  { id: "layer-03-pagoda", z: -13 },
  { id: "layer-04-foliage", z: -7 },
  { id: "layer-05-tree", z: -3 },
  { id: "layer-06-rocks", z: 1 },
];
const TEX_W = 1455;
const TEX_H = 672;
const ASPECT = TEX_W / TEX_H;

export default function Scene() {
  const canvasRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let teardown = () => {};

    const boot = async () => {
      let THREE;
      try {
        THREE = await import("three");
      } catch {
        setWebglFailed(true);
        return;
      }
      if (disposed) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
      } catch {
        setWebglFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setClearColor(0xc8b7a8, 1);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
      camera.position.set(0, 0, CAM_Z);

      const disposables = [];
      const loader = new THREE.TextureLoader();
      const width = window.innerWidth < 900 ? 1100 : TEX_W;

      const planes = BG.map((cfg) => {
        const geometry = new THREE.PlaneGeometry(1, 1);
        const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.z = cfg.z;
        mesh.renderOrder = -BG.length + BG.indexOf(cfg);
        scene.add(mesh);
        disposables.push(geometry, material);
        const texture = loader.load(`/bg/${cfg.id}-${width}.webp`);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        material.map = texture;
        material.needsUpdate = true;
        disposables.push(texture);
        return { mesh, z: cfg.z };
      });

      const fit = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        planes.forEach(({ mesh, z }) => {
          const distance = CAM_Z - z;
          const visH = visibleHeight(distance, FOV);
          const visW = visH * (w / h);
          const { w: pw, h: ph } = coverScale({ visW, visH, aspect: ASPECT });
          mesh.scale.set(pw, ph, 1);
        });
      };
      fit();

      const target = { p: 0, mx: 0, my: 0 };
      const smooth = { p: 0, mx: 0, my: 0 };

      const readProgress = () => {
        const docH = document.documentElement.scrollHeight;
        target.p = clamp01(window.scrollY / Math.max(1, docH - window.innerHeight));
      };
      const onPointer = (e) => {
        target.mx = (e.clientX / window.innerWidth) * 2 - 1;
        target.my = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("scroll", readProgress, { passive: true });
      window.addEventListener("resize", fit);
      window.addEventListener("pointermove", onPointer, { passive: true });
      readProgress();

      gsap.registerPlugin(ScrollTrigger);

      let lastP = -1;
      const render = () => {
        smooth.p += (target.p - smooth.p) * 0.09;
        smooth.mx += (target.mx - smooth.mx) * 0.05;
        smooth.my += (target.my - smooth.my) * 0.05;

        // kamera dolly: parallax muncul otomatis per kedalaman, tanpa loop tambahan
        camera.position.z = CAM_Z - smooth.p * 4.2;
        camera.position.x = smooth.mx * 0.6;
        camera.position.y = -smooth.p * 1.4 + smooth.my * 0.45;
        camera.rotation.z = smooth.mx * -0.012;
        camera.lookAt(0, -smooth.p * 0.8, -12);

        if (Math.abs(smooth.p - lastP) > 0.0002 || reduced === false) {
          renderer.render(scene, camera);
          lastP = smooth.p;
        }
      };

      const tick = () => render();
      if (!reduced) gsap.ticker.add(tick);
      render();

      teardown = () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("scroll", readProgress);
        window.removeEventListener("resize", fit);
        window.removeEventListener("pointermove", onPointer);
        scene.clear();
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      };
    };

    const idle = window.requestIdleCallback ? window.requestIdleCallback(boot, { timeout: 900 }) : setTimeout(boot, 250);

    return () => {
      disposed = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      teardown();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <img src="/bg/scene-still-1100.webp" alt="" className="h-full w-full object-cover" />
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${webglFailed ? "hidden" : ""}`} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(23,19,14,.34),transparent)]" />
    </div>
  );
}
```
Catatan implementasi (jangan diubah tanpa alasan): `<img>` dipertahankan sebagai lapisan dasar supaya tidak pernah ada layar kosong walau WebGL gagal; canvas menutupinya saat berhasil. Tirai gelap di bawah penting agar panel kertas selalu punya kontras.

Verifikasi:
- `npm run test` → masih 6 pass.
- `npm run build` → `✓ Compiled successfully`.
- `npm run dev`, lalu ukur (bukan dikira): buka `browser_exec` → `goto_url('http://localhost:3000')`, `wait_for_load()`, lalu
  `js("(() => ({ overflow: document.documentElement.scrollWidth > innerWidth, canvas: !!document.querySelector('canvas'), ctx: !!document.querySelector('canvas').getContext('webgl2') }))()")` → `overflow:false`, `canvas:true`.
- DevTools Network: 6 file `/bg/*.webp` ≤ 520 KB total, `three` chunk dimuat setelah idle.
- Emulate `prefers-reduced-motion: reduce` → canvas tetap menampilkan satu frame statis.
- Performance 10 detik scroll: frame time < 20 ms, tidak ada long task > 100 ms.
Commit: `git add -A && git commit -m "feat(m1): scene bg 6 layer dengan parallax kamera"`

---

## M2 — Katana prosedural + unsheathing di hero

### T2.1 Matematika pedang + test (TDD)
`tests/sword.test.mjs` (tulis dulu, jalankan → gagal karena modul belum ada):
```js
import test from "node:test";
import assert from "node:assert/strict";
import { PARTS, swordState, unsheatheAmount } from "../src/lib/sword.mjs";

test("enam bagian, id unik", () => {
  assert.equal(PARTS.length, 6);
  assert.equal(new Set(PARTS.map((p) => p.id)).size, 6);
});
test("progress 0 = terpasang (offset nol, label hilang)", () => {
  for (const part of swordState(0)) {
    assert.deepEqual(part.pos, PARTS.find((p) => p.id === part.id).from);
    assert.equal(part.labelOpacity, 0);
  }
});
test("progress 1 = terpecah penuh + label terlihat", () => {
  for (const part of swordState(1)) {
    assert.deepEqual(part.pos, PARTS.find((p) => p.id === part.id).to);
    assert.equal(part.labelOpacity, 1);
  }
});
test("stagger: bagian pertama lebih dulu bergerak", () => {
  const s = swordState(0.3);
  const first = s[0].pos[1] - PARTS[0].from[1];
  const last = s[5].pos[1] - PARTS[5].from[1];
  assert.ok(Math.abs(first) > Math.abs(last));
});
test("progress dijepit di luar 0..1", () => {
  assert.deepEqual(swordState(-5), swordState(0));
  assert.deepEqual(swordState(4), swordState(1));
});
test("unsheathe 0..1 monoton", () => {
  assert.equal(unsheatheAmount(0), 0);
  assert.equal(unsheatheAmount(1), 1);
  assert.ok(unsheatheAmount(0.5) > 0 && unsheatheAmount(0.5) < 1);
});
```
`src/lib/sword.mjs`:
```js
import { clamp01, easeInOutCubic } from "./scroll.mjs";

// [x, y, z]. Sumbu lokal pedang = Y, bilah menghadap +Y, saya di belakang.
export const PARTS = [
  { id: "saya", label: "Sarung", alt: "saya", kanji: "鞘", from: [0, 0, 0], to: [0, -2.9, -0.6], rotTo: 0, anchor: [0, 3.2, 0] },
  { id: "habaki", label: "Habaki", alt: "collar", kanji: "鎺", from: [0, 0.2, 0], to: [0, 1.1, 0.55], rotTo: -0.12, anchor: [0, 0.2, 0] },
  { id: "tsuba", label: "Pelindung", alt: "tsuba", kanji: "鍔", from: [0, 0.55, 0], to: [0, 2.0, 1.4], rotTo: -0.3, anchor: [0, 0.55, 0] },
  { id: "tsuka", label: "Gagang", alt: "tsuka", kanji: "柄", from: [0, -0.75, 0], to: [0, 2.95, 2.2], rotTo: -0.22, anchor: [0, -0.75, 0] },
  { id: "kashira", label: "Kashira", alt: "pommel", kanji: "頭", from: [0, -1.6, 0], to: [0, 3.9, 3.1], rotTo: -0.34, anchor: [0, -1.6, 0] },
  { id: "blade", label: "Bilah", alt: "blade", kanji: "刃", from: [0, 0, 0], to: [0, 5.6, -2.1], rotTo: 0.16, anchor: [0, 3.5, 0] },
];

const lerp = (a, b, t) => a + (b - a) * t;
const STAGGER = 0.07;

export function swordState(progress) {
  const p = clamp01(progress);
  return PARTS.map((part, index) => {
    const start = index * STAGGER;
    const local = clamp01((p - start) / (1 - start));
    const k = easeInOutCubic(local);
    return {
      id: part.id,
      pos: [lerp(part.from[0], part.to[0], k), lerp(part.from[1], part.to[1], k), lerp(part.from[2], part.to[2], k)],
      rotZ: lerp(0, part.rotTo, k),
      labelOpacity: clamp01((k - 0.45) / 0.45),
      progress: k,
    };
  });
}

export function unsheatheAmount(progress) {
  return easeInOutCubic(clamp01(progress));
}
```
Verifikasi: `npm run test` → `# pass 12`.
Commit: `git commit -am "feat(m2): sword state math + tests"`

### T2.2 Geometry katana
`src/components/scene/katana.js` (bukan komponen; fungsi builder dipakai `Scene.jsx`):
```js
export function createKatana(THREE) {
  const metals = [];
  const group = new THREE.Group();
  const parts = {};

  const steel = new THREE.MeshStandardMaterial({ color: 0xd9dee4, metalness: 0.95, roughness: 0.22 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2a2521, metalness: 0.75, roughness: 0.5 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a45c, metalness: 0.9, roughness: 0.34 });
  const lacquer = new THREE.MeshStandardMaterial({ color: 0x1d1815, metalness: 0.2, roughness: 0.32 });
  const wrap = new THREE.MeshStandardMaterial({ color: 0x141110, metalness: 0.1, roughness: 0.85 });
  metals.push(steel, iron, brass, lacquer, wrap);

  // Profil bilah: sumbu Y = panjang bilah (0 di habaki, 7 di kissaki).
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.0, 0);
  bladeShape.quadraticCurveTo(0.16, 2.4, 0.14, 4.6);
  bladeShape.quadraticCurveTo(0.11, 6.1, 0.02, 6.9);
  bladeShape.lineTo(-0.06, 7.0);
  bladeShape.quadraticCurveTo(0.02, 6.0, 0.03, 4.6);
  bladeShape.quadraticCurveTo(0.035, 2.4, 0.0, 0);

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 24 });
  bladeGeo.translate(0, 0, -0.025);
  const blade = new THREE.Mesh(bladeGeo, steel);

  // hamon: garis tipis mengikuti sisi tajam
  const hamonPoints = [];
  for (let i = 0; i <= 40; i += 1) {
    const y = (i / 40) * 6.85;
    const x = 0.02 + 0.055 * ((y / 6.85) * 1.2) + Math.sin(i * 0.9) * 0.008;
    hamonPoints.push(new THREE.Vector3(x, y, 0.032));
  }
  const hamonGeo = new THREE.BufferGeometry().setFromPoints(hamonPoints);
  const hamonMat = new THREE.LineBasicMaterial({ color: 0xf4f7fa, transparent: true, opacity: 0.55 });
  const hamon = new THREE.Line(hamonGeo, hamonMat);
  blade.add(hamon);

  const habaki = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.135, 0.3, 14), brass);
  habaki.position.y = 0.2;

  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 28), iron);
  tsuba.position.y = 0.58;
  const tsubaRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 8, 40), brass);
  tsubaRing.rotation.x = Math.PI / 2;
  tsubaRing.position.y = 0.03;
  tsuba.add(tsubaRing);

  const tsuka = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.175, 1.5, 14), lacquer);
  tsuka.position.y = -0.78;
  for (let i = 0; i < 7; i += 1) {
    const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.26), wrap);
    diamond.position.y = -0.12 - i * 0.2;
    diamond.rotation.y = Math.PI / 4;
    tsuka.add(diamond);
  }

  const kashira = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.11, 14), iron);
  kashira.position.y = -1.6;

  const sayaShape = new THREE.Shape();
  sayaShape.moveTo(0.02, -0.1);
  sayaShape.quadraticCurveTo(0.2, 2.4, 0.18, 4.6);
  sayaShape.quadraticCurveTo(0.15, 6.1, 0.06, 6.95);
  sayaShape.lineTo(-0.1, 7.05);
  sayaShape.quadraticCurveTo(-0.02, 6.0, -0.01, 4.6);
  sayaShape.quadraticCurveTo(0.0, 2.4, -0.04, -0.1);
  const sayaGeo = new THREE.ExtrudeGeometry(sayaShape, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 24 });
  sayaGeo.translate(0, 0, -0.055);
  const saya = new THREE.Mesh(sayaGeo, lacquer);

  const entries = { blade, habaki, tsuba, tsuka, kashira, saya };
  for (const [id, mesh] of Object.entries(entries)) {
    const holder = new THREE.Group();
    holder.add(mesh);
    holder.name = id;
    group.add(holder);
    parts[id] = holder;
  }

  group.scale.setScalar(0.62);
  group.position.set(1.75, -0.35, 0.4);
  group.rotation.set(0.06, 0.42, -0.34);

  return { group, parts, materials: metals, geometries: Object.values(entries).flatMap((m) => [m.geometry, ...(m.children || []).map((c) => c.geometry)].filter(Boolean)) };
}

export function addKatanaLighting(THREE, scene) {
  const key = new THREE.DirectionalLight(0xfff2dc, 2.6);
  key.position.set(4, 8, 9);
  const rim = new THREE.PointLight(0xd0342c, 26, 30);
  rim.position.set(-6, 3, 2);
  const fill = new THREE.HemisphereLight(0xc8b7a8, 0x1a1a1a, 0.9);
  scene.add(key, rim, fill);
  return [key, rim, fill];
}
```
Di `Scene.jsx` setelah planes dibuat:
```js
const { group, parts, geometries } = createKatana(THREE);
scene.add(group);
disposables.push(...geometries);
const lights = addKatanaLighting(THREE, scene);
```
Dan di loop `render()` setelah kamera di-set:
```js
const un = unsheatheAmount(smooth.u);
parts.blade.position.y = un * 2.1;          // bilah keluar dari sarung
parts.blade.position.z = un * 0.08;
parts.saya.position.y = -un * 0.12;
```
`unsheathe` diisi dari ScrollTrigger hero:
```js
ScrollTrigger.create({ trigger: "#hero", start: "top top", end: "bottom top", scrub: true, onUpdate: (self) => { target.u = self.progress; } });
```
dan tambahkan `u: 0` ke objek `target`/`smooth`, smoothing `smooth.u += (target.u - smooth.u) * 0.1`.

Verifikasi M2:
- `npm run build` lolos; console bersih setelah 2× HMR (bukti dispose benar — tidak ada `Too many active WebGL contexts`).
- Screenshot 3 posisi scroll (atas, 50%, anatomi) via `browser_exec` → canvas berisi pedang, bilah tampak keluar di posisi tengah hero.
- `js("(() => ({ overflow: document.documentElement.scrollWidth > innerWidth }))()")` → `false`.
Commit: `git commit -am "feat(m2): katana prosedural + unsheathing"`

---

## M3 — Terpecah + label 3D→DOM

### T3.1 Explode di section anatomi
`src/components/scene/Scene.jsx` — tambahkan trigger + logika:
```js
ScrollTrigger.create({
  trigger: "#anatomi",
  start: "top 75%",
  end: "bottom 55%",
  scrub: true,
  onUpdate: (self) => { target.e = self.progress; },
});
```
dan di `render()`:
```js
smooth.e += (target.e - smooth.e) * 0.1;
const state = swordState(smooth.e);
for (const part of state) {
  const holder = parts[part.id];
  holder.position.set(part.pos[0], part.pos[1], part.pos[2]);
  holder.rotation.z = part.rotZ;
  holder.rotation.y = part.rotZ * 0.6;
}
// label: proyeksi anchor bagian → koordinat layar
const v = new THREE.Vector3();
state.forEach((part, index) => {
  const el = labelRefs.current[index];
  if (!el) return;
  const spec = PARTS[index];
  v.set(spec.anchor[0], spec.anchor[1], spec.anchor[2]);
  parts[part.id].localToWorld(v);
  v.project(camera);
  el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * window.innerWidth}px, ${(-v.y * 0.5 + 0.5) * window.innerHeight}px, 0)`;
  el.style.opacity = String(part.labelOpacity);
});
```
Catatan: bilah harus **tidak** ikut diposisikan `un*2.1` saat `e > 0` — kalau `smooth.e > 0.02`, reset `parts.blade.position.y = 0` karena posisi bilah sekarang milik `swordState`. Tulis eksplisit:
```js
if (smooth.e < 0.02) { parts.blade.position.y = unsheatheAmount(smooth.u) * 2.1; parts.blade.position.z = 0; }
```

### T3.2 Overlay label (HTML, bukan canvas text)
Di `Scene.jsx`, `labelRefs = useRef([])` dan render:
```jsx
<ol aria-label="Anatomi katana" className="pointer-events-none absolute inset-0 z-10">
  {PARTS.map((part, index) => (
    <li key={part.id} ref={(el) => { labelRefs.current[index] = el; }} className="absolute left-0 top-0 opacity-0 will-change-transform" style={{ opacity: 0 }}>
      <div className="flex items-center gap-3">
        <span className="h-px w-10 bg-vermilion/70" />
        <div className="glass px-3 py-2">
          <div className="label !text-ink-soft">{String(index + 1).padStart(2, "0")} / {part.alt}</div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium">{part.label}</span>
            <span lang="ja" aria-hidden="true" className="kanji text-[13px] text-mist">{part.kanji}</span>
          </div>
        </div>
      </div>
    </li>
  ))}
</ol>
```
Label default `opacity: 0` (juga untuk reduced-motion: kalau `reduced`, set opacity 1 statis dan posisi dihitung sekali).

Verifikasi: screenshot section `#anatomi` di 3 progress (0.2/0.5/0.9): bagian bergerak terpisah, label menempel ke bagian yang benar (tidak ada label melayang di ruang kosong), dan `js("[...document.querySelectorAll('ol li')].map(li => getComputedStyle(li).opacity)")` memberi angka naik 0 → 1.
Commit: `git commit -am "feat(m3): exploded anatomy + projected labels"`

---

## M4 — Konten & section DOM

### T4.1 Data
`src/data/site.json` (konten baru, jangan ambil dari branch archive):
```json
{
  "profile": { "name": "Yogi Firmansyah", "role": "Frontend Developer & Creative Web Builder", "place": "Indonesia", "email": "TODO_ISI_EMAIL" },
  "links": { "github": "https://github.com/Ygfas" },
  "manifesto": "Antarmuka yang baik tidak berteriak. Ia mengatur jarak, memberi jeda, dan hanya bergerak saat gerakannya menjelaskan sesuatu.",
  "karya": [
    { "id": "k1", "title": "TODO_PROYEK_1", "year": 2026, "role": "Desain & build", "stack": ["Next.js", "Three.js", "GSAP"], "url": "TODO_URL_1" },
    { "id": "k2", "title": "TODO_PROYEK_2", "year": 2026, "role": "Frontend", "stack": ["Expo", "React Native"], "url": "TODO_URL_2" },
    { "id": "k3", "title": "TODO_PROYEK_3", "year": 2025, "role": "Frontend", "stack": ["React", "Vite"], "url": "TODO_URL_3" }
  ],
  "keahlian": [
    { "group": "Interface", "items": ["Next.js", "React", "Tailwind", "TypeScript"] },
    { "group": "Motion", "items": ["GSAP", "Lenis", "Three.js", "CSS transitions"] },
    { "group": "Craft", "items": ["SVG & canvas", "WebGL", "Performance budget"] },
    { "group": "Tooling", "items": ["Git", "Vercel", "Expo", "Figma"] }
  ],
  "proses": [
    { "n": "01", "title": "Bingkai", "body": "Satu kalimat tujuan, satu daftar hal yang tidak dikerjakan." },
    { "n": "02", "title": "Bentuk", "body": "Tata letak dulu; gerakan masuk setelah alurnya jelas." },
    { "n": "03", "title": "Uji", "body": "Ukur bundel dan frame time, bukan perasaan." }
  ]
}
```

### T4.2 Hero
`src/components/sections/Hero.jsx`:
```jsx
"use client";

import { LuArrowUpRight } from "react-icons/lu";
import data from "@/data/site.json";

export default function Hero() {
  return (
    <section id="hero" className="relative flex min-h-[100svh] flex-col justify-end pb-16 pt-32">
      <div className="container-page">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-7">
            <p className="label mb-6">Portfolio · 2026</p>
            <h1 className="display text-ink">
              YGFAS
              <span className="block italic text-ink-soft">interface &amp; motion</span>
            </h1>
            <p className="label mt-5">Yogi Firmansyah — {data.profile.place}</p>
            <p className="mt-8 max-w-[46ch] text-[17px] leading-relaxed text-ink-soft">
              {data.profile.role}. Saya membangun halaman yang tenang: jarak yang benar, gerakan yang punya alasan, dan detail yang bisa saya jelaskan enam bulan kemudian.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#karya" className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm text-paper-hi transition-transform duration-300 hover:-translate-y-0.5">
                Lihat karya
                <LuArrowUpRight className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
              <a href="#kontak" className="text-sm text-ink-soft underline decoration-vermilion/40 underline-offset-4 hover:decoration-vermilion">Mulai percakapan</a>
            </div>
          </div>
          <div className="col-span-12 hidden items-end justify-end md:col-span-5 md:flex">
            <p className="label max-w-[22ch] text-right">Scroll — bilah keluar dari sarungnya</p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

### T4.3 Manifesto + Kepala section
`src/components/SectionHead.jsx` (dipakai semua section, ini yang mencegah halaman monoton):
```jsx
export default function SectionHead({ n, title, note }) {
  return (
    <header className="mb-12">
      <div className="flex items-baseline justify-between gap-6">
        <span className="label">{n} / {title}</span>
        {note ? <span className="label hidden md:block">{note}</span> : null}
      </div>
      <div className="hairline mt-4" />
    </header>
  );
}
```

`src/components/sections/Manifesto.jsx`:
```jsx
import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

export default function Manifesto() {
  return (
    <section id="manifesto" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="01" title="Manifesto" note="Kenapa halaman ini bergerak" />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-9">
            <blockquote className="glass p-8 md:p-12">
              <p className="display !text-[clamp(26px,3.4vw,46px)] !leading-[1.18] text-ink" data-reveal>
                {data.manifesto}
              </p>
            </blockquote>
          </div>
          <aside className="col-span-12 md:col-span-3 md:pt-6">
            <p className="label mb-3">Catatan</p>
            <p className="text-sm leading-relaxed text-ink-soft">Setiap animasi di sini punya tugas: menjelaskan kedalaman, urutan, atau sebab. Kalau tidak, ia dihapus.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
```

### T4.4 Anatomi (teks pendukung scene)
`src/components/sections/Anatomi.jsx` — section 150vh, teks di kiri, ruang kosong kanan untuk pedang + label:
```jsx
import SectionHead from "@/components/SectionHead";

export default function Anatomi() {
  return (
    <section id="anatomi" className="relative min-h-[150vh] py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="02" title="Anatomi" note="Satu bilah, enam bagian" />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-5">
            <h2 className="display !text-[clamp(30px,4vw,58px)] text-ink" data-reveal>
              Pedang tidak dibaca sebagai satu benda.
            </h2>
            <p className="mt-6 max-w-[42ch] text-[15px] leading-relaxed text-ink-soft" data-reveal>
              Ia urutan: sarung, habaki, pelindung, gagang, kashira, bilah. Cara kerja saya sama — bagian yang tidak terlihat menentukan apakah sisanya terasa benar.
            </p>
            <p className="label mt-10">Scroll untuk memisahkan</p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

### T4.5 Karya
`src/components/sections/Karya.jsx`:
```jsx
import { LuArrowUpRight } from "react-icons/lu";
import { SiNextdotjs, SiReact, SiThreedotjs, SiGreensock, SiVercel } from "react-icons/si";
import SectionHead from "@/components/SectionHead";
import data from "@/data/site.json";

const ICONS = { "Next.js": SiNextdotjs, React: SiReact, "Three.js": SiThreedotjs, GSAP: SiGreensock, Vercel: SiVercel };

export default function Karya() {
  return (
    <section id="karya" className="relative py-[clamp(88px,11vw,168px)]">
      <div className="container-page">
        <SectionHead n="03" title="Karya" note="Dipilih, bukan semuanya" />
        <ul className="flex flex-col gap-3">
          {data.karya.map((item, index) => (
            <li key={item.id} data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
              <a href={item.url} className="glass group flex flex-col gap-4 p-6 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 md:flex-row md:items-center md:justify-between md:p-8">
                <div className="flex items-baseline gap-5">
                  <span className="label shrink-0">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[clamp(20px,2.4vw,30px)] font-medium tracking-tight text-ink">{item.title}</h3>
                    <p className="mt-1 text-sm text-mist">{item.role} · {item.year}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                  <span className="flex items-center gap-2 text-mist">
                    {item.stack.map((tech) => {
                      const Icon = ICONS[tech];
                      return Icon ? <Icon key={tech} size={16} aria-label={tech} /> : null;
                    })}
                  </span>
                  <LuArrowUpRight className="text-vermilion transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" size={20} />
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
```

### T4.6 Keahlian / Proses / Kontak / Footer
- `src/components/sections/Keahlian.jsx`: grid 2×2 `glass` panel, judul grup (Geist Mono), daftar item dengan `hairline` antar baris.
- `src/components/sections/Proses.jsx`: 3 kolom, tiap kolom: nomor besar (Instrument Serif italic), judul, body, `hairline` di atas.
- `src/components/sections/Kontak.jsx`: panel `glass` besar; link `mailto:` + GitHub (`LuMail`, `LuGithub`), jam lokal `Intl.DateTimeFormat("id-ID", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, hour: "2-digit", minute: "2-digit" })` di-update tiap 30 detik via `useEffect`, dan stempel hanko: `<span className="kanji grid h-14 w-14 place-items-center rounded-md bg-vermilion text-paper-hi">刃</span>` (SVG/teks, bukan gambar).
- `src/components/SiteFooter.jsx`: nama, tahun, "Kembali ke atas" (`<a href="#hero">`), plus `label` "Dibangun dengan Next.js · Three.js · GSAP · Lenis".
- `src/app/page.js` menyusun: `<Hero/> <Manifesto/> <Anatomi/> <Karya/> <Keahlian/> <Proses/> <Kontak/> <SiteFooter/>`.

### T4.7 ScrollFX (satu pemilik animasi DOM)
`src/components/ScrollFX.jsx`:
```jsx
"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ScrollFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(document.querySelectorAll("[data-reveal]"));
    if (reduced) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    items.forEach((el) => observer.observe(el));
    ScrollTrigger.refresh();
    return () => observer.disconnect();
  }, []);
  return null;
}
```
Pasang di `src/app/page.js` (bukan layout, supaya ikut lifecycle page).

### T4.8 Isi konten asli
Ganti `TODO_*` di `src/data/site.json` (email + 3 proyek + URL). Lalu:
`npm run test` → 12 pass, `npm run build` → sukses.
Commit: `git add -A && git commit -m "feat(m4): sections, konten, glass panels"`

---

## M5 — Poles, aksesibilitas, budget

- T5.1 Hapus aset template: `rm public/{file,globe,next,vercel,window}.svg` — lalu `grep -rn "next.svg\|vercel.svg" src` harus kosong.
- T5.2 Skip link + landmark: di `page.js` tambahkan `<a href="#hero" className="sr-only focus:not-sr-only">Lewati ke konten</a>` (Tailwind `sr-only` sudah ada di v4).
- T5.3 Viewport matrix (skill `references/visual-verification.md`): 320/390/768/1024/1280/1440 →
  `js("(() => ({ overflow: document.documentElement.scrollWidth > innerWidth, heroH: document.querySelector('#hero').getBoundingClientRect().height }))()")` → `overflow:false` semua, `heroH` ≥ innerHeight.
- T5.4 Audit DOM (satu ekspresi): link tanpa nama aksesibel, `img` tanpa `alt`, `id` ganda, urutan heading, `documentElement.lang` → **0 masalah**.
- T5.5 Budget: setelah `npm run build`, cek ukuran `.next/static/chunks` — route JS gz < 700 KB (three ada di chunk terpisah), aset sendiri < 900 KB (bg webp + still). Tulis angkanya di komentar PR/commit message.
- T5.6 Lighthouse mobile: Performance ≥ 75 (canvas berat, realistis), Accessibility ≥ 95, LCP < 2.5s (LCP harus teks atau still image, bukan canvas).
- T5.7 Reduced motion: emulate → semua `[data-reveal]` terlihat, canvas satu frame statis, label anatomi tetap terbaca (opacity 1 dan posisi statis).
Commit: `git commit -am "chore(m5): a11y, budget, viewport pass"`

## M6 — Opsional: video section

Kalau ingin `gemini_generated_video.mp4` (1280×720, 24fps, 10s, 8.7 MB) dipakai sebagai latar section kontak:
```bash
ffmpeg -i gemini_generated_video.mp4 -t 8 -vf "scale=1280:-2" -an -c:v libvpx-vp9 -crf 34 -b:v 0 public/bg/loop.webm
ls -la public/bg/loop.webm   # target < 1.6MB; kalau lebih, naikkan crf ke 38
```
Pasang `<video autoPlay muted loop playsInline poster="/bg/scene-still-1100.webp">` di section kontak, `preload="none"`, dimulai hanya saat section terlihat (IntersectionObserver). Kalau target ukuran tidak tercapai, **jangan dipakai** — still + parallax sudah cukup.

---

## Tests / validation ringkas

| Perintah | Harapan |
|---|---|
| `npm run prep:bg` | 14 webp di `public/bg`, total < 700 KB |
| `npm run test` | `# pass 12` `# fail 0` |
| `npm run lint` | tanpa output, exit 0 |
| `npm run build` | `✓ Compiled successfully`, route `/` static |
| `npm run dev` + measurement | `overflow:false`, canvas `webgl2` ada, 6 tekstur termuat, frame time < 20 ms desktop |
| Screenshot 4 posisi (hero 0%, hero 60%, anatomi 50%, kontak) | bilah keluar, bagian terpisah + label menempel, tidak ada label di ruang kosong |
| Reduced motion | satu frame statis, semua teks terlihat, label terbaca |

Urutan TDD wajib: tulis test → `npm run test` (gagal) → implementasi → `npm run test` (hijau) → commit. Jangan menulis implementasi sebelum test merah.

## Risks / tradeoffs / open questions

- **Kontras di atas aset**: bagian gelap (batu, pagoda) membuat ink tidak terbaca. Aturan di bahasa desain (panel kertas wajib di area gelap) bukan saran — kalau dilanggar, audit T5.2 akan gagal secara visual.
- **Aset 4K tidak ada**: 1455×672 adalah resolusi maksimum. Di layar 2560px lebar, layer akan sedikit lembut. Jangan upscale (buram); biarkan, atau minta render ulang 2× dari generator aset.
- **Bilah + sarung berbagi profil**: keduanya melihat dari 3/4, jadi tabrakan z-fighting bisa muncul saat terpasang. Mitigasi: `saya` depth 0.11 vs bilah 0.05 (sudah dibedakan) dan `polygonOffset` kalau masih berkedip.
- **Env map tidak dipakai**: bilah memakai 3 lampu (key/rim/fill) + metalness 0.95. Kalau baja terlihat datar, tambahkan `PMREMGenerator` + `RoomEnvironment` dari `three/examples/jsm/environments/RoomEnvironment.js` (tetap tanpa dependency baru).
- **Mobile**: 6 tekstur 1455px (≈ 4 MB VRAM per layer setelah decode) bisa berat di HP lama. Kalau frame time > 30 ms di 390px: muat set 1100 (sudah disiapkan) dan turunkan dpr ke 1.5.
- **Scroll jauh**: canvas fixed berarti scene hidup sepanjang halaman. Kalau kamera dolly terlalu jauh, layer background akan membesar berlebihan — batas aman `z` dolly 4.2 unit (sudah di kode). Jangan naikkan tanpa cek ulang.
- **Open questions** (jawab saat eksekusi M4): email asli, 3 proyek + URL, dan apakah M6 (video) mau dipakai. Wordmark hero sudah dikunci: **YGFAS** (subtitle "interface & motion", label nama lengkap di bawahnya).

## Definition of done

`npm run test && npm run lint && npm run build` hijau; latar 6 layer bergerak dengan kedalaman nyata; katana prosedural keluar dari sarung di hero dan terpecah 6 bagian dengan label yang menempel; semua teks terbaca (panel kertas di area gelap); reduced-motion aman; tidak ada overflow horizontal di 320–1440px; aset bg ≤ 700 KB; tidak ada satu pun file dari branch `archive/portfolio-v1` yang disalin.
