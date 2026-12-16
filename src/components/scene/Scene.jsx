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

      const planes = BG.map((cfg, index) => {
        const geometry = new THREE.PlaneGeometry(1, 1);
        const material = new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.z = cfg.z;
        mesh.renderOrder = -BG.length + index;
        scene.add(mesh);
        disposables.push(geometry, material);

        const texture = loader.load(`/bg/${cfg.id}-${width}.webp`);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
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

      const render = () => {
        smooth.p += (target.p - smooth.p) * 0.09;
        smooth.mx += (target.mx - smooth.mx) * 0.05;
        smooth.my += (target.my - smooth.my) * 0.05;

        // Kamera dolly: parallax per kedalaman muncul dari proyeksi perspektif.
        camera.position.z = CAM_Z - smooth.p * 4.2;
        camera.position.x = smooth.mx * 0.6;
        camera.position.y = -smooth.p * 1.4 + smooth.my * 0.45;
        camera.rotation.z = smooth.mx * -0.012;
        camera.lookAt(0, -smooth.p * 0.8, -12);

        renderer.render(scene, camera);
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
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* fallback hanya dipasang kalau WebGL gagal: hemat 100KB saat canvas jalan */}
      {webglFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/bg/scene-still-1100.webp"
          alt=""
          className="h-full w-full object-cover"
        />
      ) : null}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full ${webglFailed ? "hidden" : ""}`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(23,19,14,.34),transparent)]" />
    </div>
  );
}
