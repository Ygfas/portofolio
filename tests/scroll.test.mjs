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
