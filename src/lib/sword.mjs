import { clamp01, easeInOutCubic } from "./scroll.mjs";

/*
 * Sumbu lokal pedang = Y. Bilah menghadap +Y (kissaki di atas), gagang di bawah
 * tsuba. Semua posisi di sini adalah posisi holder (Group) di ruang grup pedang.
 */
export const PARTS = [
  { id: "saya", label: "Sarung", alt: "saya", kanji: "鞘", from: [0, 0, 0], to: [0, -3.1, -0.9], rotTo: -0.3, anchor: [0, 4.2, 0] },
  { id: "habaki", label: "Habaki", alt: "habaki", kanji: "鎺", from: [0, 0, 0], to: [0, 0.9, 0.7], rotTo: -0.12, anchor: [0, 0.2, 0] },
  { id: "tsuba", label: "Pelindung", alt: "tsuba", kanji: "鍔", from: [0, 0, 0], to: [0, 1.9, 1.6], rotTo: -0.34, anchor: [0, 0.58, 0] },
  { id: "tsuka", label: "Gagang", alt: "tsuka", kanji: "柄", from: [0, 0, 0], to: [0, 2.8, 2.4], rotTo: -0.22, anchor: [0, -0.78, 0] },
  { id: "kashira", label: "Kashira", alt: "kashira", kanji: "頭", from: [0, 0, 0], to: [0, 3.9, 3.3], rotTo: -0.38, anchor: [0, -1.6, 0] },
  { id: "blade", label: "Bilah", alt: "blade", kanji: "刃", from: [0, 0, 0], to: [0, 5.4, -2.6], rotTo: 0.2, anchor: [0, 4.2, 0] },
];

const STAGGER = 0.07;
const lerp = (a, b, t) => a + (b - a) * t;

/** State terpecah: progress 0 = utuh, 1 = semua bagian terpisah. */
export function swordState(progress) {
  const p = clamp01(progress);
  return PARTS.map((part, index) => {
    const start = index * STAGGER;
    const local = p >= 1 ? 1 : clamp01((p - start) / (1 - start));
    const k = easeInOutCubic(local);
    return {
      id: part.id,
      pos: [
        lerp(part.from[0], part.to[0], k),
        lerp(part.from[1], part.to[1], k),
        lerp(part.from[2], part.to[2], k),
      ],
      rotZ: lerp(0, part.rotTo, k),
      labelOpacity: clamp01((k - 0.45) / 0.45),
      progress: k,
    };
  });
}

/** Sarung ditarik turun-menyamping: bilah jadi terlihat. */
export function unsheathe(progress) {
  const k = easeInOutCubic(clamp01(progress));
  return {
    pos: [0, lerp(0, -3.6, k), lerp(0, -0.5, k)],
    rotZ: lerp(0, -0.55, k),
  };
}

export function unsheatheAmount(progress) {
  return easeInOutCubic(clamp01(progress));
}
