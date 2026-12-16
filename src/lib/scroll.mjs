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

/** Ukuran plane (unit world) supaya tekstur dengan aspect tertentu selalu menutup viewport. */
export function coverScale({ visW, visH, aspect, overscan = 1.25 }) {
  const h = Math.max(visH, visW / aspect) * overscan;
  return { w: h * aspect, h };
}

/** Jarak z -> tinggi viewport yang terlihat (fov dalam derajat). */
export function visibleHeight(distance, fovDeg) {
  return 2 * distance * Math.tan((fovDeg * Math.PI) / 360);
}
