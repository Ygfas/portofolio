"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clamp01, coverScale, visibleHeight } from "@/lib/scroll.mjs";
import { KATANA_LAYERS, LABELS, bladeFlash, labelVisibility, layerState } from "@/lib/sword.mjs";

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

// Katana: plate portrait dari aset user.
const KATANA_ASPECT = 756 / 1344;
const KATANA_REF_Z = 0.35;

export default function Scene() {
  const canvasRef = useRef(null);
  const labelRefs = useRef([]);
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
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        });
      } catch {
        setWebglFailed(true);
        return;
      }

      // ponytail: pixel ratio dibatasi 1.5 (bukan DPR penuh) — scene di belakang
      // scrim + blur, jadi bedanya tak terlihat tapi biaya fill turun drastis.
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.setClearColor(0x0b0b0a, 1);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
      camera.position.set(0, 0, CAM_Z);

      const disposables = [];
      const loader = new THREE.TextureLoader();
      // Frame dianggap "kotor" saat ada hal yang mengubah gambar: tekstur selesai
      // dimuat, resize, atau nilai gerak belum konvergen.
      let painted = false;
      let repaint = () => {};
      const invalidate = () => {
        painted = false;
        repaint();
      };
      const bgWidth = window.innerWidth < 900 ? 1100 : TEX_W;
      const katanaWidth = window.innerWidth < 900 ? 512 : 756;
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      const planes = BG.map((cfg, index) => {
        const geometry = new THREE.PlaneGeometry(1, 1);
        const material = new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.z = cfg.z;
        mesh.renderOrder = -20 + index;
        scene.add(mesh);
        disposables.push(geometry, material);

        const texture = loader.load(`/bg/${cfg.id}-${bgWidth}.webp`, invalidate);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAniso;
        material.map = texture;
        material.needsUpdate = true;
        disposables.push(texture);

        return { mesh, z: cfg.z };
      });

      // ---- plate katana (aura belakang, sarung, bilah, aura depan) --------
      const katanaPlanes = KATANA_LAYERS.map((cfg, index) => {
        const geometry = new THREE.PlaneGeometry(1, 1);
        const material = new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.z = cfg.z;
        mesh.renderOrder = -6 + index;
        scene.add(mesh);
        disposables.push(geometry, material);

        const texture = loader.load(`/katana/${cfg.id}-${katanaWidth}.webp`, invalidate);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = maxAniso;
        material.map = texture;
        material.needsUpdate = true;
        disposables.push(texture);

        return { id: cfg.id, mesh, material, baseZ: cfg.z, isAura: cfg.id.startsWith("aura") };
      });
      const katanaById = Object.fromEntries(katanaPlanes.map((plane) => [plane.id, plane]));
      const labelVec = new THREE.Vector3();

      const fit = () => {
        invalidate();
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

        // Semua plate katana dihitung dari satu jarak acuan supaya tetap
        // terdaftar (registered) walau z-nya berbeda.
        const refDist = CAM_Z - KATANA_REF_Z;
        const refH = visibleHeight(refDist, FOV) * 0.97;
        const refW = refH * (w / h);
        const spread = w < 768 ? 0 : refW * 0.26;

        katanaPlanes.forEach(({ mesh, baseZ, isAura }) => {
          const k = (CAM_Z - baseZ) / refDist;
          const planeH = refH * k * (isAura ? 1.18 : 1);
          mesh.scale.set(planeH * KATANA_ASPECT, planeH, 1);
          mesh.position.x = spread * k;
          mesh.userData.baseH = planeH;
        });
      };
      fit();

      const target = { p: 0, u: 0, e: 0, mx: 0, my: 0 };
      const smooth = { p: 0, u: 0, e: 0, mx: 0, my: 0 };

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

      const heroTrigger = document.querySelector("#hero")
        ? ScrollTrigger.create({
            trigger: "#hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              target.u = self.progress;
              if (reduced) repaint();
            },
          })
        : null;

      const anatomiTrigger = document.querySelector("#anatomi")
        ? ScrollTrigger.create({
            trigger: "#anatomi",
            start: "top 75%",
            end: "bottom 55%",
            scrub: true,
            onUpdate: (self) => {
              target.e = self.progress;
              if (reduced) repaint();
            },
          })
        : null;

      const render = () => {
        // reduced-motion: langsung ke nilai target (tanpa pelunakan), jadi satu
        // frame per event scroll/resize sudah cukup dan tidak ada animasi.
        const k0 = reduced ? 1 : 0.06;
        const k1 = reduced ? 1 : 0.07;
        const k2 = reduced ? 1 : 0.04;
        smooth.p += (target.p - smooth.p) * k0;
        smooth.u += (target.u - smooth.u) * k1;
        smooth.e += (target.e - smooth.e) * k1;
        smooth.mx += (target.mx - smooth.mx) * k2;
        smooth.my += (target.my - smooth.my) * k2;

        // Diam = tidak perlu paint. Tanpa ini scene membakar CPU/GPU 60fps
        // selamanya walau semua nilai sudah berhenti (idle, tab di background).
        if (
          !reduced &&
          painted &&
          Math.abs(target.p - smooth.p) < 1e-4 &&
          Math.abs(target.u - smooth.u) < 1e-4 &&
          Math.abs(target.e - smooth.e) < 1e-4 &&
          Math.abs(target.mx - smooth.mx) < 1e-4 &&
          Math.abs(target.my - smooth.my) < 1e-4
        ) {
          return;
        }

        // Kamera dolly: parallax per kedalaman muncul dari proyeksi perspektif.
        camera.position.z = CAM_Z - smooth.p * 4.2;
        camera.position.x = smooth.mx * 0.6;
        camera.position.y = -smooth.p * 1.4 + smooth.my * 0.45;
        camera.rotation.z = smooth.mx * -0.012;
        camera.lookAt(0, -smooth.p * 0.8, -12);

        const state = layerState({ unsheathe: smooth.u, explode: smooth.e });
        const zoom = 1 - 0.16 * smooth.e; // menjauh sedikit saat berpisah agar semua bagian tetap di frame
        katanaPlanes.forEach(({ id, mesh, material, baseZ }) => {
          const s = state[id];
          const baseH = mesh.userData.baseH || 6;
          mesh.scale.set(baseH * KATANA_ASPECT * zoom, baseH * zoom, 1);
          mesh.position.y = s.y;
          mesh.position.z = baseZ + s.z * 0.5;
          mesh.rotation.z = s.rotZ + smooth.mx * 0.012;
          mesh.rotation.y = smooth.mx * 0.05;
          material.opacity = s.opacity;
        });

        // kilau baja: warna material dikali >1 sesaat saat bilah keluar penuh
        const flash = bladeFlash(smooth.u);
        katanaById.blade.material.color.setScalar(1 + flash);

        renderer.render(scene, camera);
        painted = true;

        // label anatomi: proyeksikan anchor plate ke koordinat layar
        const labelAlpha = labelVisibility(smooth.e);
        LABELS.forEach((label, index) => {
          const el = labelRefs.current[index];
          const plane = katanaById[label.id];
          if (!el || !plane) return;
          labelVec.set(label.anchor[0] - 0.5, 0.5 - label.anchor[1], 0);
          plane.mesh.localToWorld(labelVec);
          labelVec.project(camera);
          const px = (labelVec.x * 0.5 + 0.5) * window.innerWidth;
          const py = (-labelVec.y * 0.5 + 0.5) * window.innerHeight;
          el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
          el.style.opacity = String(labelAlpha);
        });
      };

      const tick = () => render();
      // reduced-motion: tidak ada rAF loop, cukup render ulang saat scroll/resize
      const redraw = () => render();
      if (!reduced) {
        gsap.ticker.add(tick);
      } else {
        window.addEventListener("scroll", redraw, { passive: true });
        window.addEventListener("resize", redraw);
        // di mode ini tidak ada ticker: gambar ulang sinkron setiap nilai target
        // berubah (ScrollTrigger/resize/tekstur selesai dimuat).
        repaint = () => render();
      }
      render();

      teardown = () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("scroll", redraw);
        window.removeEventListener("resize", redraw);
        heroTrigger?.kill();
        anatomiTrigger?.kill();
        window.removeEventListener("scroll", readProgress);
        window.removeEventListener("resize", fit);
        window.removeEventListener("pointermove", onPointer);
        scene.clear();
        disposables.forEach((item) => item.dispose());
        renderer.dispose();
      };
    };

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(boot, { timeout: 900 })
      : setTimeout(boot, 250);

    return () => {
      disposed = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      teardown();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {webglFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/bg/scene-still-1100.webp"
          alt=""
          className="h-full w-full object-cover grayscale contrast-[1.05]"
        />
      ) : null}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full grayscale contrast-[1.05] ${webglFailed ? "hidden" : ""}`}
      />
      {/* scrim: art monokrom tetap terlihat, teks di luar panel tetap terbaca */}
      <div className="scene-scrim absolute inset-0" />

      {/* label anatomi: posisi ditulis dari proyeksi 3D, teksnya tetap HTML */}
      <ol aria-label="Anatomi pedang" className="pointer-events-none absolute inset-0 hidden md:block">
        {LABELS.map((label, index) => (
          <li
            key={label.id}
            ref={(el) => {
              labelRefs.current[index] = el;
            }}
            className="absolute left-0 top-0 opacity-0 will-change-transform"
          >
            <div className="-translate-x-full flex items-center gap-3">
              <div className="glass px-3 py-2">
                <div className="label !text-ink-soft">
                  {String(index + 1).padStart(2, "0")} / {label.alt}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-ink">{label.label}</span>
                  <span lang="ja" aria-hidden="true" className="kanji text-[13px] text-mist">
                    {label.kanji}
                  </span>
                </div>
              </div>
              <span className="h-px w-10 bg-vermilion/60" />
            </div>
          </li>
        ))}
      </ol>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(23,19,14,.34),transparent)]" />
    </div>
  );
}
