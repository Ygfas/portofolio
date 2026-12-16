import test from "node:test";
import assert from "node:assert/strict";
import { PARTS, swordState, unsheathe, unsheatheAmount } from "../src/lib/sword.mjs";

test("enam bagian, id unik", () => {
  assert.equal(PARTS.length, 6);
  assert.equal(new Set(PARTS.map((p) => p.id)).size, 6);
});

test("progress 0 = terpasang (offset nol, label hilang)", () => {
  for (const part of swordState(0)) {
    const spec = PARTS.find((p) => p.id === part.id);
    assert.deepEqual(part.pos, spec.from);
    assert.equal(part.labelOpacity, 0);
  }
});

test("progress 1 = terpecah penuh + label terlihat", () => {
  for (const part of swordState(1)) {
    const spec = PARTS.find((p) => p.id === part.id);
    assert.deepEqual(part.pos, spec.to);
    assert.equal(part.labelOpacity, 1);
  }
});

test("stagger: bagian pertama bergerak lebih dulu daripada yang terakhir", () => {
  const state = swordState(0.3);
  const first = state[0];
  const last = state[state.length - 1];
  const firstSpec = PARTS[0];
  const lastSpec = PARTS[PARTS.length - 1];
  const firstMoved = Math.abs(first.pos[1] - firstSpec.from[1]);
  const lastMoved = Math.abs(last.pos[1] - lastSpec.from[1]);
  assert.ok(firstMoved > lastMoved);
});

test("progress dijepit di luar 0..1", () => {
  assert.deepEqual(swordState(-5), swordState(0));
  assert.deepEqual(swordState(4), swordState(1));
});

test("unsheathe 0..1 monoton dan menghasilkan target sarung", () => {
  assert.equal(unsheathe(0).pos[1], 0);
  assert.equal(unsheathe(0).rotZ, 0);
  assert.equal(unsheathe(1).pos[1], -3.6);
  assert.equal(unsheathe(1).rotZ, -0.55);
  const mid = unsheathe(0.5);
  assert.ok(mid.pos[1] < 0 && mid.pos[1] > -3.6);
  assert.ok(unsheatheAmount(0) === 0 && unsheatheAmount(1) === 1);
});
