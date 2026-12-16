import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { addKatanaLighting, createKatana } from "../src/components/scene/katana.mjs";
import { unsheathe } from "../src/lib/sword.mjs";

const katana = createKatana(THREE);
katana.group.updateMatrixWorld(true);

test("enam holder bagian, semua ada", () => {
  assert.deepEqual(
    Object.keys(katana.parts).sort(),
    ["blade", "habaki", "kashira", "saya", "tsuba", "tsuka"],
  );
});

test("dimensi masuk akal (tidak ada geometri NaN atau raksasa)", () => {
  const box = new THREE.Box3().setFromObject(katana.group);
  const size = box.getSize(new THREE.Vector3());
  assert.ok(Number.isFinite(size.x) && Number.isFinite(size.y) && Number.isFinite(size.z));
  assert.ok(size.y > 4 && size.y < 9, `tinggi pedang ${size.y}`);
  assert.ok(size.x < 4, `lebar pedang ${size.x}`);
  assert.ok(size.z < 4, `tebal pedang ${size.z}`);
});

test("pedang berada di sisi kanan dan di dalam frustum kamera hero", () => {
  const camera = new THREE.PerspectiveCamera(45, 1262 / 568, 0.1, 120);
  camera.position.set(0, 0, 16);
  camera.lookAt(0, 0, -12);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();

  const center = new THREE.Box3().setFromObject(katana.group).getCenter(new THREE.Vector3());
  const ndc = center.clone().project(camera);
  assert.ok(Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1, `pusat pedang di NDC x=${ndc.x} y=${ndc.y}`);
  assert.ok(ndc.x > 0, "pedang harus di separuh kanan layar");
});

test("bilah tersembunyi saat terpasang, menyembul saat sarung ditarik", () => {
  const blade = katana.parts.blade;
  const saya = katana.parts.saya;

  saya.position.set(0, unsheathe(0).pos[1], unsheathe(0).pos[2]);
  katana.group.updateMatrixWorld(true);
  const sheathedBox = new THREE.Box3().setFromObject(blade);
  const sayaBox = new THREE.Box3().setFromObject(saya);
  assert.ok(
    sayaBox.min.y <= sheathedBox.min.y && sayaBox.max.y >= sheathedBox.max.y,
    "sarung menutupi bilah saat terpasang",
  );

  const pulled = unsheathe(1);
  saya.position.set(pulled.pos[0], pulled.pos[1], pulled.pos[2]);
  saya.rotation.z = pulled.rotZ;
  katana.group.updateMatrixWorld(true);
  const outBox = new THREE.Box3().setFromObject(blade);
  const sayaOut = new THREE.Box3().setFromObject(saya);
  assert.ok(outBox.max.y > sayaOut.max.y + 1, "ujung bilah keluar di atas sarung setelah ditarik");
});

test("lighting mengembalikan tiga lampu", () => {
  const scene = new THREE.Scene();
  const { lights } = addKatanaLighting(THREE, scene);
  assert.equal(lights.length, 3);
  assert.equal(scene.children.length, 3);
});
