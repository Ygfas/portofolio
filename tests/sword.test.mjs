import test from "node:test";
import assert from "node:assert/strict";
import {
  KATANA_LAYERS,
  LABELS,
  bladeFlash,
  labelVisibility,
  layerState,
} from "../src/lib/sword.mjs";

test("empat plate katana, id unik, urutan z naik", () => {
  assert.equal(KATANA_LAYERS.length, 4);
  assert.equal(new Set(KATANA_LAYERS.map((l) => l.id)).size, 4);
  const z = KATANA_LAYERS.map((l) => l.z);
  assert.deepEqual([...z].sort((a, b) => a - b), z);
});

test("label hanya menunjuk plate yang ada, anchor di dalam gambar", () => {
  const ids = new Set(KATANA_LAYERS.map((l) => l.id));
  for (const label of LABELS) {
    assert.ok(ids.has(label.id), `label ${label.id} tidak punya plate`);
    const [x, y] = label.anchor;
    assert.ok(x > 0 && x < 1 && y > 0 && y < 1, `anchor ${label.id} di luar 0..1`);
  }
});

test("saat istirahat: sarung di posisi nol, bilah tak terlihat", () => {
  const state = layerState({ unsheathe: 0, explode: 0 });
  assert.equal(state.scabbard.y, 0);
  assert.equal(state.scabbard.rotZ, 0);
  assert.equal(state.blade.opacity, 0);
  assert.ok(state["aura-front"].opacity > 0.5);
});

test("unsheathe penuh: bilah terlihat penuh, sarung turun", () => {
  const state = layerState({ unsheathe: 1, explode: 0 });
  assert.equal(state.blade.opacity, 1);
  assert.equal(state.scabbard.y, -1.9);
  assert.ok(state.blade.y > 0);
});

test("opacity bilah monoton naik terhadap unsheathe", () => {
  const a = layerState({ unsheathe: 0.2 }).blade.opacity;
  const b = layerState({ unsheathe: 0.6 }).blade.opacity;
  const c = layerState({ unsheathe: 1 }).blade.opacity;
  assert.ok(a < b && b <= c);
});

test("explode memisahkan bilah dan sarung aura melawan arah", () => {
  const state = layerState({ unsheathe: 1, explode: 1 });
  assert.ok(state.blade.y - state.scabbard.y >= 3.5, `jarak ${state.blade.y - state.scabbard.y}`);
  assert.ok(state.blade.z > state.scabbard.z, "bilah harus di depan sarung");
  assert.ok(state["aura-back"].y < 0 && state["aura-front"].y < 0, "aura bergerak berlawanan dari bilah");
  assert.ok(Math.abs(state.scabbard.rotZ) > 0.1, "sarung harus miring saat berpisah");
});

test("progress di luar 0..1 dijepit dan tanpa argumen aman", () => {
  assert.deepEqual(layerState({ unsheathe: -3, explode: -2 }), layerState({ unsheathe: 0, explode: 0 }));
  assert.deepEqual(layerState({ unsheathe: 9, explode: 7 }), layerState({ unsheathe: 1, explode: 1 }));
  assert.equal(layerState().scabbard.y, 0);
});

test("kilau bilah hanya muncul di sekitar ujung unsheathe", () => {
  assert.equal(bladeFlash(0), 0);
  assert.equal(bladeFlash(0.5), 0);
  assert.ok(bladeFlash(0.82) > 0.5);
  assert.equal(bladeFlash(1), 0);
  assert.ok(bladeFlash(2) === 0 && bladeFlash(-1) === 0);
});

test("label muncul setelah explode lewat sepertiga", () => {
  assert.equal(labelVisibility(0), 0);
  assert.equal(labelVisibility(0.2), 0);
  assert.ok(labelVisibility(0.58) > 0.95);
  assert.equal(labelVisibility(1), 1);
});
