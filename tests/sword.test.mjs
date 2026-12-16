import test from "node:test";
import assert from "node:assert/strict";
import { KATANA_LAYERS, layerState } from "../src/lib/sword.mjs";

test("empat plate katana, id unik, urutan z naik", () => {
  assert.equal(KATANA_LAYERS.length, 4);
  assert.equal(new Set(KATANA_LAYERS.map((l) => l.id)).size, 4);
  const z = KATANA_LAYERS.map((l) => l.z);
  assert.deepEqual([...z].sort((a, b) => a - b), z);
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

test("explode memisahkan bilah dan sarung minimal lima unit", () => {
  const state = layerState({ unsheathe: 1, explode: 1 });
  assert.ok(state.blade.y - state.scabbard.y >= 5, `jarak ${state.blade.y - state.scabbard.y}`);
  assert.ok(state.blade.z > state.scabbard.z, "bilah harus di depan sarung");
});

test("progress di luar 0..1 dijepit", () => {
  assert.deepEqual(layerState({ unsheathe: -3, explode: -2 }), layerState({ unsheathe: 0, explode: 0 }));
  assert.deepEqual(layerState({ unsheathe: 9, explode: 7 }), layerState({ unsheathe: 1, explode: 1 }));
});

test("tanpa argumen tidak error", () => {
  assert.equal(layerState().scabbard.y, 0);
});
