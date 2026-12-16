# Plan — Web AI modern, 3D + parallax (rebuild dari nol)

Tanggal: 2026-12-16 19:23 (WIB) · Repo: `D:\Coding\next\my-po` · Branch: `main` @ `d9d6c5c`

## Goal

Bangun ulang portfolio jadi landing page bergaya produk AI modern: latar 3D sungguhan (three.js) yang bergerak mengikuti scroll dan pointer, isi konten baru dari nol, tanpa memakai satu pun aset/komponen dari versi lama.

## Konteks sekarang / asumsi

- `main` = scaffold Create Next App bersih: `src/app/{layout.js,page.js,globals.css}` masih template default.
- Dependency SUDAH terpasang di `node_modules` dan dipertahankan di `package.json`: `next@16.2.10`, `react@19.2.4`, `three@0.187`, `gsap@3.15`, `lenis@1.3`, `motion@15`, `react-icons@5.7`, `tailwindcss@4` (+`@tailwindcss/postcss`), `eslint@9`. `next.config.mjs` sudah `reactCompiler: true`.
- Tailwind v4 aktif lewat `postcss.config.mjs`; `globals.css` sudah `@import "tailwindcss";`.
- `@/*` → `./src/*` (jsconfig).
- Versi lama (pixel-manga portfolio, semua komponen + JSON konten) tersimpan di branch `archive/portfolio-v1` (commit `361242b`). **Jangan di-copy apa pun dari sana** — hanya dependency-nya yang dipakai, dan itu sudah ada di `main`.
- Bahasa UI: Indonesia. Konten nyata (nama proyek, email) diisi user di langkah M2-T5.
- Node `v26.13.1` → `node:test` tersedia, jadi test tanpa dependency baru.

### Soal "bg video dipecah 100 layer"

Literal 100 layer = 100 texture + 100 draw call + 100 mask alpha yang tepinya pecah; hasilnya lebih jelek dan lebih berat daripada 4–6 layer. Pendekatan yang benar untuk sensasi kedalaman itu ada tiga, dan plan ini memakai semuanya secara berurutan:

1. **M1 (default): 3D murni.** Particle field di beberapa kedalaman + wireframe core. Parallax = kamera & grup yang bergerak beda kecepatan per kedalaman. Tajam, ringan, nol preprocessing.
2. **M4a (opsional): shader depth-displacement.** Satu video + satu depth map; tiap piksel digeser sesuai depth × scroll. Ini "100 layer" yang sebenarnya (depth kontinu, tak terbatas), tanpa mask. Butuh pipeline depth (berat, lihat M4).
3. **M4b (opsional, murah): 6 plate WebP.** Subjek / midground / background dipisah manual, tiap plate parallax sendiri. Paling tajam, tanpa GPU berat, butuh aset.

Default rilis = M1. M4 hanya kalau user tetap mau latar video.

## Arsitektur

Satu route statis (`src/app/page.js`) yang menyusun section; satu canvas WebGL fixed di belakang konten (`DeepField`), digerakkan progress scroll dari satu sumber (Lenis) + pointer; semua teks/section tetap HTML biasa di atas canvas supaya tetap terbaca, terindeks, dan bisa diakses. `three` di-load dinamis di dalam `useEffect` (bukan import statis) agar first paint tidak menunggu ~160KB gz.

```
src/app/layout.js          font Geist/GeistMono, metadata, <SmoothScroll/> + <DeepField/>
src/app/page.js            header + hero + capabilities + work + process + contact
src/app/globals.css        token warna/type Tailwind v4, base, utility
src/components/DeepField.jsx     three.js scene (client, dynamic import three)
src/components/SmoothScroll.jsx  Lenis + GSAP ticker wiring (client)
src/components/Reveal.jsx        reveal on scroll (GSAP/IntersectionObserver, client)
src/components/SiteHeader.jsx    nav sticky tipis
src/components/SiteFooter.jsx
src/components/sections/{Hero,Capabilities,Work,Process,Contact}.jsx
src/data/site.json         satu sumber konten
src/lib/depth.mjs          matematika parallax (pure, dites)
tests/depth.test.mjs       node:test
```

## Bahasa desain (dipakai konsisten, jangan improvisasi)

- Latar `#05070C`, teks `#E9EEFB`, teks redup `#8593AD`, garis `rgba(233,238,251,.12)`.
- Aksen tunggal: `#6EA8FF` + gradien ke `#B48CFF` hanya untuk glow/hairline, bukan blok warna besar.
- Tipografi: Geist Sans untuk display (clamp 40→112px, tracking `-0.04em`, weight 500), Geist Mono untuk label kecil uppercase (`11px`, tracking `0.18em`, warna dim).
- Grid: max-width `1180px`, gutter `24px` (mobile) / `40px` (≥1024), section padding vertikal `clamp(96px,12vw,180px)`.
- Border-radius kecil (8–14px); kartu = `bg-white/[0.03]` + `border border-white/10` + blur halus. Tanpa drop shadow tebal.
- Motion: hanya transform/opacity; durasi 200–700ms; easing `cubic-bezier(.22,1,.36,1)`. Semua dimatikan saat `prefers-reduced-motion: reduce`.

---

## M0 — Fondasi (tokens, provider, test harness)

### T1. Token & base CSS
File: `src/app/globals.css` — ganti seluruh isi:

```css
@import "tailwindcss";

@theme inline {
  --color-base: #05070c;
  --color-ink: #e9eefb;
  --color-dim: #8593ad;
  --color-accent: #6ea8ff;
  --color-accent-2: #b48cff;
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@layer base {
  html {
    scroll-behavior: auto; /* Lenis yang urus, bukan browser */
    -webkit-text-size-adjust: 100%;
  }
  body {
    background: var(--color-base);
    color: var(--color-ink);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  ::selection { background: var(--color-accent); color: #05070c; }
  :focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
  }
}

@layer components {
  .container-page { width: 100%; max-width: 1180px; margin-inline: auto; padding-inline: 24px; }
  @media (min-width: 1024px) { .container-page { padding-inline: 40px; } }
  .label { font-family: var(--font-mono); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--color-dim); }
  .display { font-size: clamp(40px, 7.5vw, 112px); line-height: .95; letter-spacing: -.04em; font-weight: 500; }
  .hairline { height: 1px; background: rgba(233, 238, 251, .12); }
  .card-soft { background: rgba(255, 255, 255, .03); border: 1px solid rgba(255, 255, 255, .1); border-radius: 14px; backdrop-filter: blur(8px); }
}
```

Verifikasi: `npm run build` → `✓ Compiled successfully`, lalu `npm run dev` dan `curl -s localhost:3000 | grep -c base` ≥ 1.
Commit: `git add -A && git commit -m "feat(m0): design tokens + base css"`

### T2. Test harness (node:test, tanpa dependency baru)
`package.json` → tambah di `scripts`: `"test": "node --test tests"`.

`src/lib/depth.mjs` (pure, tanpa React/three; `.mjs` supaya bisa di-import `node --test` tanpa ubah `type`):

```js
/** Progress scroll 0..1, 0 di atas, 1 saat dasar tercapai. */
export function scrollProgress({ scrollY, viewportH, docH }) {
  const max = docH - viewportH;
  if (!Number.isFinite(max) || max <= 0) return 0;
  return Math.min(1, Math.max(0, scrollY / max));
}

/** Semakin dekat (depth→1) semakin jauh geserannya; depth 0 = diam. */
export function layerOffset(progress, { depth, strength = 1 }) {
  return progress * depth * strength;
}

/** Pointer -1..1 → sudut kamera kecil. */
export function pointerTilt(pointer, amount = 0.12) {
  return Math.min(1, Math.max(-1, pointer)) * amount;
}
```

`tests/depth.test.mjs`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { scrollProgress, layerOffset, pointerTilt } from "../src/lib/depth.mjs";

test("progress 0 di atas", () => {
  assert.equal(scrollProgress({ scrollY: 0, viewportH: 800, docH: 3000 }), 0);
});
test("progress 1 saat dasar", () => {
  assert.equal(scrollProgress({ scrollY: 2200, viewportH: 800, docH: 3000 }), 1);
});
test("overscroll dijepit", () => {
  assert.equal(scrollProgress({ scrollY: 9999, viewportH: 800, docH: 3000 }), 1);
  assert.equal(scrollProgress({ scrollY: -50, viewportH: 800, docH: 3000 }), 0);
});
test("doc lebih pendek dari viewport tidak NaN", () => {
  assert.equal(scrollProgress({ scrollY: 0, viewportH: 1200, docH: 900 }), 0);
});
test("layer dekat bergeser lebih jauh", () => {
  assert.ok(layerOffset(1, { depth: 1 }) > layerOffset(1, { depth: 0.2 }));
  assert.equal(layerOffset(0, { depth: 1 }), 0);
});
test("pointer tilt dijepit", () => {
  assert.equal(pointerTilt(5, 0.1), 0.1);
  assert.equal(pointerTilt(-5, 0.1), -0.1);
});
```

Verifikasi: `npm run test` → `# pass 6` `# fail 0`.
Commit: `git commit -am "test(m0): depth math"`.

### T3. SmoothScroll (Lenis + GSAP satu ticker)
`src/components/SmoothScroll.jsx`:

```jsx
"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.2 });
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
```

Catatan: jangan bikin rAF kedua untuk Lenis — dua loop = scroll tersendat.

Verifikasi: `npm run build` lolos; di dev, scroll terasa halus dan `ScrollTrigger` tidak warning di console.
Commit: `git commit -am "feat(m0): smooth scroll provider"`.

### T4. Layout + metadata
`src/app/layout.js` — ganti seluruh isi:

```jsx
import { Geist, Geist_Mono } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: "Yogi Firmansyah — Interface & Motion",
  description:
    "Frontend developer yang membangun antarmuka web: tata letak rapi, gerakan yang punya alasan, dan performa yang diukur.",
  openGraph: { title: "Yogi Firmansyah — Interface & Motion", type: "website", locale: "id_ID" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
```

Verifikasi: `npm run build` → metadata muncul di `.next/` build output; `npm run dev` lalu `curl -s localhost:3000 | grep -o "Interface & Motion" | head -1` → `Interface & Motion`.
Commit: `git commit -am "feat(m0): layout, fonts, metadata"`.

---

## M1 — DeepField: 3D parallax nyata

### T1. Komponen scene
`src/components/DeepField.jsx`:

```jsx
"use client";

import { useEffect, useRef } from "react";
import { scrollProgress, layerOffset, pointerTilt } from "@/lib/depth.mjs";

const LAYERS = [
  { depth: 0.12, count: 1100, size: 0.02, z: -18, color: 0x27334d },
  { depth: 0.35, count: 620, size: 0.032, z: -11, color: 0x4a6798 },
  { depth: 0.65, count: 300, size: 0.045, z: -5, color: 0x86aeff },
  { depth: 1.0, count: 90, size: 0.06, z: 1.5, color: 0xd6e3ff },
];

export default function DeepField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let teardown = () => {};

    (async () => {
      let THREE;
      try {
        THREE = await import("three");
      } catch {
        return; // tanpa three: canvas tetap kosong, CSS gradient jadi fallback
      }
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x05070c, 0.055);

      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
      camera.position.set(0, 0, 8);

      const disposables = [];
      const groups = LAYERS.map((layer) => {
        const positions = new Float32Array(layer.count * 3);
        for (let i = 0; i < layer.count; i += 1) {
          positions[i * 3] = (Math.random() - 0.5) * 26;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
          positions[i * 3 + 2] = layer.z + (Math.random() - 0.5) * 2.5;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const material = new THREE.PointsMaterial({
          color: layer.color,
          size: layer.size,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        });
        const points = new THREE.Points(geometry, material);
        disposables.push(geometry, material);
        scene.add(points);
        return { points, depth: layer.depth };
      });

      const coreGeometry = new THREE.IcosahedronGeometry(1.6, 1);
      const coreMaterial = new THREE.MeshBasicMaterial({ color: 0x9dc0ff, wireframe: true, transparent: true, opacity: 0.5 });
      const core = new THREE.Mesh(coreGeometry, coreMaterial);
      const haloGeometry = new THREE.TorusGeometry(2.9, 0.006, 6, 160);
      const haloMaterial = new THREE.MeshBasicMaterial({ color: 0x6ea8ff, transparent: true, opacity: 0.55 });
      const halo = new THREE.Mesh(haloGeometry, haloMaterial);
      halo.rotation.x = Math.PI / 2.6;
      core.add(halo);
      disposables.push(coreGeometry, coreMaterial, haloGeometry, haloMaterial);
      scene.add(core);

      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();

      const target = { p: 0, mx: 0, my: 0 };
      const smooth = { p: 0, mx: 0, my: 0 };

      const readScroll = () => {
        target.p = scrollProgress({
          scrollY: window.scrollY,
          viewportH: window.innerHeight,
          docH: document.documentElement.scrollHeight,
        });
      };
      const onPointer = (event) => {
        target.mx = (event.clientX / window.innerWidth) * 2 - 1;
        target.my = (event.clientY / window.innerHeight) * 2 - 1;
      };

      window.addEventListener("scroll", readScroll, { passive: true });
      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", onPointer, { passive: true });
      readScroll();

      let frame = 0;
      let running = !reduced;
      const render = () => {
        smooth.p += (target.p - smooth.p) * 0.07;
        smooth.mx += (target.mx - smooth.mx) * 0.05;
        smooth.my += (target.my - smooth.my) * 0.05;

        groups.forEach((g) => {
          g.points.position.y = layerOffset(smooth.p, { depth: g.depth, strength: 7 });
          g.points.rotation.y = pointerTilt(smooth.mx, 0.06 * g.depth);
        });

        core.rotation.y += 0.0016;
        core.rotation.x = 0.15 + pointerTilt(smooth.my, 0.2);
        core.position.y = 0.9 - smooth.p * 2.6;
        camera.position.x = pointerTilt(smooth.mx, 0.45);
        camera.position.y = -pointerTilt(smooth.my, 0.3);
        camera.lookAt(0, core.position.y * 0.35, 0);

        renderer.render(scene, camera);
        if (running) frame = requestAnimationFrame(render);
      };
      render();

      const onVisibility = () => {
        const visible = document.visibilityState === "visible" && !reduced;
        if (visible && !running) {
          running = true;
          render();
        } else if (!visible && running) {
          running = false;
          cancelAnimationFrame(frame);
        }
      };
      document.addEventListener("visibilitychange", onVisibility);

      teardown = () => {
        running = false;
        cancelAnimationFrame(frame);
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("scroll", readScroll);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointer);
        scene.clear();
        disposables.forEach((item) => item.dispose());
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      teardown();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(110,168,255,.16),transparent_60%),radial-gradient(90%_60%_at_80%_110%,rgba(180,140,255,.12),transparent_65%)]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
```

Pasang di `src/app/page.js` sebagai elemen pertama (`<DeepField />`) dan pastikan konten dibungkus `relative z-0`.

Verifikasi:
- `npm run test` → `# pass 6` (tidak boleh rusak).
- `npm run build` → `✓ Compiled successfully`.
- `npm run dev`: buka `localhost:3000`, console bersih (tidak ada `THREE.WebGLRenderer: Error`), particle terlihat, scroll → layer bergeser beda kecepatan, pointer → kamera miring halus.
- DevTools → Rendering → `prefers-reduced-motion: reduce`: canvas diam satu frame.

Commit: `git commit -am "feat(m1): deep field 3d parallax scene"`.

### T2. Guard performa
- `renderer.setPixelRatio` ≤ 2 (sudah), jangan tambah postprocessing/bloom (biaya GPU besar, nilai visual kecil di scene additive).
- Pastikan canvas `pointer-events-none` (sudah) supaya teks & tombol tetap bisa diklik.

Verifikasi: DevTools Performance 10 detik scroll → frame time rata-rata < 20ms di desktop (target 60fps), no long task > 100ms. Di mobile 375px emulation tetap jalan.

---

## M2 — Konten & section

### T1. Sumber konten
`src/data/site.json` (konten baru; **jangan** copy dari branch archive):

```json
{
  "profile": {
    "name": "Yogi Firmansyah",
    "role": "Interface & Motion Engineer",
    "place": "Indonesia",
    "statement": "Membangun antarmuka web yang terasa hidup tanpa mengorbankan kejelasan.",
    "email": "TODO_ISI_EMAIL"
  },
  "links": {
    "github": "https://github.com/Ygfas",
    "email": "mailto:TODO_ISI_EMAIL"
  },
  "capabilities": [
    { "id": "system", "title": "Interface systems", "body": "Token, layout, komponen, dan state yang konsisten dari halaman pertama sampai kesepuluh." },
    { "id": "motion", "title": "3D & motion", "body": "WebGL, GSAP, Lenis. Gerakan dipakai untuk menunjukkan hierarki, bukan sebagai hiasan." },
    { "id": "perf", "title": "Performance", "body": "Anggaran bundel, render di server, dan animasi yang berhenti saat tidak terlihat." },
    { "id": "ai", "title": "AI-shaped UX", "body": "Alur streaming, state menunggu, dan kejelasan saat mesin salah — antarmuka untuk produk yang tidak selalu benar." }
  ],
  "work": [
    { "id": "w1", "title": "TODO_PROYEK_1", "year": 2026, "role": "Desain & build", "stack": ["Next.js", "WebGL"], "url": "TODO_URL" },
    { "id": "w2", "title": "TODO_PROYEK_2", "year": 2025, "role": "Frontend", "stack": ["React", "GSAP"], "url": "TODO_URL" }
  ],
  "process": [
    { "n": "01", "title": "Bingkai", "body": "Satu kalimat tujuan, satu daftar hal yang tidak dikerjakan." },
    { "n": "02", "title": "Bentuk", "body": "Wireframe diam dulu; animasi masuk setelah alurnya jelas." },
    { "n": "03", "title": "Uji", "body": "Ukur bundel dan frame time, bukan perasaan." }
  ]
}
```

Verifikasi: `node -e "const s=require('./src/data/site.json');console.log(Object.keys(s).join(','))"` → `profile,links,capabilities,work,process`.
Commit: `git commit -am "feat(m2): content source"`.

### T2. Hero
`src/components/sections/Hero.jsx` — full-height, label mono, display statement, dua CTA, satu baris status. Tanpa gambar. Grid 12 kolom, teks kiri 8 kolom.

Verifikasi: `npm run dev` → hero memakai ≥ 88vh, display font clamp, tidak ada horizontal scroll (`document.documentElement.scrollWidth === window.innerWidth` di console harus `true`).

### T3. Capabilities / Work / Process
- `src/components/sections/Capabilities.jsx`: grid 2×2 (≥768px), `card-soft`, judul + body, hairline antar item.
- `src/components/sections/Work.jsx`: daftar baris (bukan kartu): indeks mono, judul besar, tahun, hover → judul bergeser 4px & warna aksen; satu `<a>` per baris dengan `aria-label` lengkap.
- `src/components/sections/Process.jsx`: tiga kolom bernomor, garis hairline di atas.

Verifikasi: `npm run build` lolos; keyboard Tab menyusuri semua link dengan `:focus-visible` terlihat; `npm run lint` tanpa error.

### T4. Header, Footer, page compose
- `src/components/SiteHeader.jsx`: sticky atas, blur tipis, nama + 3 anchor (`#kerja`, `#proses`, `#kontak`), tautan GitHub.
- `src/components/SiteFooter.jsx`: jam lokal live (`Intl.DateTimeFormat` dengan `timeZone` device), tahun berjalan, kembali ke atas.
- `src/app/page.js`: `<DeepField/>` → `<SiteHeader/>` → `<main>` berisi Hero/Capabilities/Work/Process/Contact → `<SiteFooter/>`. Tambah `<a href="#konten">` skip-link tersembunyi sampai fokus.

Verifikasi: `npm run build` → `Route (app) / ○ (Static)`; `curl -s localhost:3000 | grep -c 'id="kontak"'` → `1`.

### T5. Ganti placeholder konten
Isi `TODO_*` di `src/data/site.json` dengan data asli (email, minimal 2 proyek + URL). Setelah itu `npm run test` + `npm run build` lagi.

Commit: `git commit -am "feat(m2): sections + content"`.

---

## M3 — Poles & aksesibilitas (wajib sebelum deploy)

T1. Hapus aset template: `rm public/{file,globe,next,vercel,window}.svg`, hapus `/next.svg` dsb. dari kode bila masih tersisa.
T2. `Reveal` behaviour: `src/components/Reveal.jsx` pakai `IntersectionObserver` (bukan GSAP ScrollTrigger) — 20 baris, tidak menambah state global; `once: true`, translate 16px + opacity. Hormati `prefers-reduced-motion`.
T3. Cek nada kontras: `--color-dim` (`#8593AD`) di atas `#05070C` ≈ 6.4:1 → aman untuk teks kecil.
T4. Lighthouse (Chrome DevTools) mobile: Performance ≥ 80, Accessibility ≥ 95, LCP < 2.5s (LCP harus teks hero, bukan canvas).

Verifikasi: `npm run lint && npm run test && npm run build` → semua hijau; commit `chore(m3): polish`.

---

## M4 — Opsional: latar video depth-parallax (hanya kalau M1 kurang)

Biaya jujur: pipeline depth butuh torch + model (~2–6 GB VRAM atau CPU lambat), output video ~6–10MB untuk 15 detik. Kalau ini terlalu berat, pakai **M4b** (6 plate WebP) yang hasilnya lebih tajam dan lebih ringan.

### M4a. Pipeline depth
Prasyarat: `ffmpeg -version` ada; `uv` ada (sudah terpasang di mesin ini).

```bash
# 1. cek tool
ffmpeg -version | head -1
# 2. potong klip 15s, 24fps, 1280px
mkdir -p public/bg/frames public/bg/depth
ffmpeg -i src-bg.mp4 -t 15 -vf "fps=24,scale=1280:-2" public/bg/frames/%04d.png
# 3. depth map (Depth-Anything-V2 kecil); output grayscale 16-bit
uv run --with torch --with torchvision --with transformers python scripts/depth.py public/bg/frames public/bg/depth
# 4. encode balik (depth sebagai video grayscale, disimpan terpisah)
ffmpeg -framerate 24 -i public/bg/depth/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 26 public/bg/depth.mp4
ffmpeg -framerate 24 -i public/bg/frames/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 24 -movflags +faststart public/bg/color.mp4
```

`scripts/depth.py`: loop frame → `pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf")` → simpan grayscale.

### M4b. Shader pengganti (dipasang hanya di `DeepField`)
Ganti particle field dengan satu `PlaneGeometry(2,2)` fullscreen + `ShaderMaterial`:

```glsl
// fragment
uniform sampler2D uColor; uniform sampler2D uDepth;
uniform float uScroll; uniform float uStrength; uniform float uLayers; // 0 = kontinu, 100 = pecah 100 langkah
varying vec2 vUv;
void main() {
  float d = texture2D(uDepth, vUv).r;
  float q = uLayers > 0.0 ? floor(d * uLayers) / uLayers : d;
  float shift = (q - 0.5) * uStrength * uScroll;
  vec2 uv = clamp(vUv + vec2(0.0, shift), vec2(0.001), vec2(0.999));
  vec3 col = texture2D(uColor, uv).rgb;
  // isi celah geseran dengan warna dasar supaya tidak ada garis hitam
  vec3 edge = texture2D(uColor, vUv).rgb;
  gl_FragColor = vec4(mix(edge, col, step(0.001, 1.0 - abs(shift))), 1.0);
}
```

`uLayers = 0` = parallax halus (rekomendasi). `uLayers = 100` = efek "100 layer" literal — dipakai hanya kalau user minta banding keras.

Batas: `THREE.VideoTexture` butuh `video.play()` setelah gesture pertama di iOS; sediakan poster fallback statis.

Verifikasi: `npm run build` lolos, 2 video tidak preload di jaringan awal (cek DevTools Network: hanya poster yang dimuat sebelum scroll), dan `prefers-reduced-motion` menampilkan frame statis.

---

## Tests / validation ringkas

| Perintah | Harapan |
|---|---|
| `npm run test` | `# pass 6` `# fail 0` |
| `npm run lint` | tanpa output, exit 0 |
| `npm run build` | `✓ Compiled successfully` + route `/` static |
| `npm run dev` + manual | parallax scroll & pointer jalan; reduced-motion diam; 375px tanpa overflow horizontal; console bersih |

Manual check (harus lolos semua): hero terbaca tanpa canvas; Tab bisa ke semua link; skip-link muncul saat fokus; tidak ada `scrollLeft` horizontal; frame time < 20ms desktop.

## Risks / tradeoffs / open questions

- **"100 layer" literal ditolak secara teknis** (lihat bagian awal). Diganti 4 layer 3D nyata + (opsional) shader depth kontinu. Kalau user tetap mau 100 plane ber-mask, itu jadi pekerjaan aset terpisah dan hasilnya lebih berat, lebih pecah.
- **GPU mobile**: additive particle + pixelRatio 2 masih aman di mid-range; kalau frame time > 25ms, turunkan `count` layer terjauh 1100 → 600 dan cap dpr ke 1.5.
- **Bundle**: `three` (~160KB gz) di-load dinamis setelah mount; LCP tetap teks. Kalau build report menaruh three di chunk awal, pindahkan import ke `useEffect` (sudah begitu) dan jangan import `three` di file lain.
- **Lenis + ScrollTrigger** hanya satu ticker. Kalau nanti perlu sinkron, update lewat `lenis.on("scroll")`, jangan bikin rAF ketiga.
- **Konten**: `TODO_*` di `src/data/site.json` wajib diisi user (email + minimal 2 proyek) sebelum M3 dianggap selesai.
- **Open**: warna aksen `#6EA8FF` vs `#7CF7D4` (mint) — plan ini pakai biru; ganti satu baris token kalau mau mint. Apakah M4 (video) memang dibutuhkan, atau cukup M1 3D murni?

## Definition of done

`npm run test && npm run lint && npm run build` hijau, hero 3D parallax jalan di desktop + mobile tanpa overflow, reduced-motion aman, konten asli terisi, tidak ada file/komponen dari branch `archive/portfolio-v1` yang disalin.
