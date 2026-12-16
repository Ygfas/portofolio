import { clamp01, easeInOutCubic } from "./scroll.mjs";

/*
 * Katana = 4 plate 2D (aset user, portrait 756x1344) yang ditumpuk di z berbeda.
 * Urutan: aura belakang -> sarung -> bilah -> aura depan.
 * Semua posisi di sini adalah offset world (unit), y = sumbu pedang (vertikal).
 */
export const KATANA_LAYERS = [
  { id: "aura-back", z: -1.7, renderOrder: -2 },
  { id: "scabbard", z: 0.35, renderOrder: -1 },
  { id: "blade", z: 0.5, renderOrder: 0 },
  { id: "aura-front", z: 1.5, renderOrder: 1 },
];

/** Label anatomi. anchor = fraksi gambar (0..1) dari kiri-atas plate. */
export const LABELS = [
  { id: "blade", label: "Bilah", alt: "blade", kanji: "刃", anchor: [0.52, 0.5] },
  { id: "scabbard", label: "Sarung", alt: "saya", kanji: "鞘", anchor: [0.5, 0.62] },
];

/**
 * State tiap plate dari dua progress:
 * - unsheathe (0..1): sarung ditarik turun, bilah muncul.
 * - explode (0..1): bagian-bagian berpisah untuk section anatomi.
 */
export function layerState({ unsheathe = 0, explode = 0 } = {}) {
  const u = easeInOutCubic(clamp01(unsheathe));
  const e = easeInOutCubic(clamp01(explode));
  const n = (v) => v + 0; // normalisasi -0 -> 0

  return {
    "aura-back": {
      y: n(-0.35 * u - 1.35 * e),
      z: n(-0.4 * e),
      rotZ: n(-0.01 * u - 0.06 * e),
      opacity: n(0.9 - 0.4 * e),
    },
    scabbard: {
      y: n(-1.9 * u - 2.15 * e),
      z: n(-0.5 * e),
      rotZ: n(-0.05 * u - 0.16 * e),
      opacity: n(1 - 0.15 * e),
    },
    blade: {
      y: n(0.3 * u + 1.75 * e),
      z: n(0.4 * e),
      rotZ: n(0.03 * u + 0.1 * e),
      opacity: clamp01((u - 0.12) / 0.55),
    },
    "aura-front": {
      y: n(0.2 * u - 0.9 * e),
      z: n(0.6 * e),
      rotZ: n(0.01 * u + 0.08 * e),
      opacity: n(0.85 - 0.35 * e),
    },
  };
}

/** Kilau singkat tepat saat bilah keluar penuh (0..0.6). */
export function bladeFlash(unsheathe = 0) {
  const u = clamp01(unsheathe);
  const spike = 1 - Math.abs(u - 0.82) / 0.1;
  return Math.max(0, spike) * 0.6;
}

/** Seberapa terlihat label anatomi. */
export function labelVisibility(explode = 0) {
  return clamp01((explode - 0.28) / 0.3);
}
