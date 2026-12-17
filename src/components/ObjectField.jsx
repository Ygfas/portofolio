"use client";

/* Bidang objek 3D: beberapa bentuk abstrak yang berputar pelan, bereaksi ke
   scroll dan pointer. Bukan model produk — cuma bentuk yang menjelaskan ruang. */

import { useEffect, useRef } from "react";

const SHAPES = [
  { kind: "knot", color: 1, pos: [-2.6, 0.9, -1.2], scale: 0.9, spin: 0.35 },
  { kind: "ico", color: 0, pos: [2.4, -0.6, -0.4], scale: 1.05, spin: -0.28 },
  { kind: "octa", color: 2, pos: [0.9, 1.6, 0.6], scale: 0.6, spin: 0.5 },
  { kind: "dodeca", color: 0, pos: [-1.4, -1.5, 0.8], scale: 0.75, spin: -0.4 },
  { kind: "torus", color: 2, pos: [3.4, 1.9, -2.2], scale: 0.7, spin: 0.22 },
  { kind: "box", color: 0, pos: [-3.7, -1.9, -2.6], scale: 0.85, spin: 0.3 },
];

const COLORS = {
  0: 0xd8d3c9, // ink-soft
  1: 0xf4604c, // vermilion
  2: 0x948d82, // mist
};

export default function ObjectField() {
  const canvasRef = useRef(null);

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
        return;
      }
      if (disposed) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
      camera.position.set(0, 0, 9);

      const geometries = {
        knot: new THREE.TorusKnotGeometry(0.62, 0.19, 96, 12),
        ico: new THREE.IcosahedronGeometry(0.85, 0),
        octa: new THREE.OctahedronGeometry(0.9, 0),
        dodeca: new THREE.DodecahedronGeometry(0.85, 0),
        torus: new THREE.TorusGeometry(0.7, 0.16, 20, 64),
        box: new THREE.BoxGeometry(1.2, 1.2, 1.2),
      };

      const disposables = Object.values(geometries);
      const group = new THREE.Group();
      scene.add(group);

      const meshes = SHAPES.map((cfg) => {
        const geometry = geometries[cfg.kind];
        const color = COLORS[cfg.color];
        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(geometry, 18),
          new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }),
        );
        const solid = new THREE.Mesh(
          geometry,
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.055, depthWrite: false }),
        );
        wire.add(solid);
        wire.position.set(...cfg.pos);
        wire.scale.setScalar(cfg.scale);
        disposables.push(wire.geometry, wire.material, solid.material);
        group.add(wire);
        return { mesh: wire, spin: cfg.spin, baseY: cfg.pos[1] };
      });

      const fit = () => {
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, rect.width);
        const h = Math.max(1, rect.height);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      fit();

      let progress = 0;
      const readProgress = () => {
        const section = canvas.closest("section");
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const span = rect.height - window.innerHeight;
        progress = span <= 0 ? 0.5 : Math.min(1, Math.max(0, -rect.top / span));
      };

      const target = { x: 0, y: 0 };
      const smooth = { x: 0, y: 0 };
      const onPointer = (event) => {
        target.x = (event.clientX / window.innerWidth) * 2 - 1;
        target.y = (event.clientY / window.innerHeight) * 2 - 1;
      };

      const render = () => {
        smooth.x += (target.x - smooth.x) * 0.04;
        smooth.y += (target.y - smooth.y) * 0.04;

        group.rotation.y = progress * Math.PI * 0.9 + smooth.x * 0.35;
        group.rotation.x = Math.sin(progress * Math.PI) * 0.25 + smooth.y * 0.2;
        camera.position.z = 9 - progress * 2.2;

        meshes.forEach(({ mesh, spin, baseY }, index) => {
          mesh.rotation.x += spin * 0.004;
          mesh.rotation.y += spin * 0.006;
          mesh.position.y = baseY + Math.sin(progress * Math.PI * 2 + index) * 0.35;
        });

        renderer.render(scene, camera);
      };

      let raf = 0;
      const loop = () => {
        render();
        raf = requestAnimationFrame(loop);
      };
      const start = () => {
        if (!raf) raf = requestAnimationFrame(loop);
      };
      const stop = () => {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      };

      const reducedMode = reduced;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (reducedMode) {
            if (entry.isIntersecting) render();
            return;
          }
          if (entry.isIntersecting) start();
          else stop();
        },
        { rootMargin: "120px" },
      );
      io.observe(canvas);

      if (reducedMode) {
        render();
        window.addEventListener("scroll", render, { passive: true });
        window.addEventListener("resize", fit);
      } else {
        window.addEventListener("scroll", readProgress, { passive: true });
        window.addEventListener("resize", fit);
        window.addEventListener("pointermove", onPointer, { passive: true });
        readProgress();
      }

      teardown = () => {
        stop();
        io.disconnect();
        window.removeEventListener("scroll", readProgress);
        window.removeEventListener("scroll", render);
        window.removeEventListener("resize", fit);
        window.removeEventListener("pointermove", onPointer);
        scene.clear();
        disposables.forEach((item) => item.dispose?.());
        renderer.dispose();
      };
    };

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(boot, { timeout: 1200 })
      : setTimeout(boot, 300);

    return () => {
      disposed = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      teardown();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="h-full w-full" />;
}
