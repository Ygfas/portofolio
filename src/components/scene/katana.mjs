/**
 * Katana prosedural. Sumbu lokal Y = panjang pedang: kissaki (ujung bilah) di +Y,
 * gagang di -Y. Semua mesh dibungkus holder (Group) supaya posisi/rotasi bagian
 * bisa dianimasikan tanpa menyentuh geometri.
 */
export function createKatana(THREE) {
  const group = new THREE.Group();
  const parts = {};
  const scrap = [];

  const steel = new THREE.MeshStandardMaterial({ color: 0xd7dde4, metalness: 1, roughness: 0.18 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2a2521, metalness: 0.8, roughness: 0.45 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a45c, metalness: 0.9, roughness: 0.3 });
  const lacquer = new THREE.MeshStandardMaterial({ color: 0x201a17, metalness: 0.25, roughness: 0.28 });
  const wrap = new THREE.MeshStandardMaterial({ color: 0x141110, metalness: 0.1, roughness: 0.9 });

  // ---- bilah -------------------------------------------------------------
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.0, 0);
  bladeShape.quadraticCurveTo(0.16, 2.4, 0.14, 4.6);
  bladeShape.quadraticCurveTo(0.11, 6.1, 0.02, 6.9);
  bladeShape.lineTo(-0.06, 7.0);
  bladeShape.quadraticCurveTo(0.02, 6.0, 0.03, 4.6);
  bladeShape.quadraticCurveTo(0.035, 2.4, 0.0, 0);

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 26,
  });
  bladeGeo.translate(0, 0.62, -0.025);
  const blade = new THREE.Mesh(bladeGeo, steel);
  scrap.push(bladeGeo);

  // hamon: garis temper tipis di sisi tajam
  const hamonPoints = [];
  for (let i = 0; i <= 48; i += 1) {
    const y = 0.62 + (i / 48) * 6.8;
    const curve = (y - 0.62) / 6.8;
    hamonPoints.push(new THREE.Vector3(0.03 + curve * 0.06 + Math.sin(i * 0.9) * 0.006, y, 0.03));
  }
  const hamonGeo = new THREE.BufferGeometry().setFromPoints(hamonPoints);
  const hamonMat = new THREE.LineBasicMaterial({ color: 0xf6f8fa, transparent: true, opacity: 0.5 });
  const hamon = new THREE.Line(hamonGeo, hamonMat);
  blade.add(hamon);
  scrap.push(hamonGeo);

  // ---- habaki (collar kuningan) -----------------------------------------
  const habakiGeo = new THREE.CylinderGeometry(0.15, 0.135, 0.3, 16);
  const habaki = new THREE.Mesh(habakiGeo, brass);
  habaki.position.y = 0.66;
  scrap.push(habakiGeo);

  // ---- tsuba (pelindung) -------------------------------------------------
  const tsubaGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 30);
  const tsuba = new THREE.Mesh(tsubaGeo, iron);
  tsuba.position.y = 0.58;
  const ringGeo = new THREE.TorusGeometry(0.34, 0.012, 8, 44);
  const ring = new THREE.Mesh(ringGeo, brass);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.032;
  tsuba.add(ring);
  scrap.push(tsubaGeo, ringGeo);

  // ---- tsuka (gagang) ----------------------------------------------------
  const tsukaGeo = new THREE.CylinderGeometry(0.155, 0.178, 1.5, 16);
  const tsuka = new THREE.Mesh(tsukaGeo, lacquer);
  tsuka.position.y = -0.2;
  scrap.push(tsukaGeo);
  for (let i = 0; i < 7; i += 1) {
    const diamondGeo = new THREE.BoxGeometry(0.27, 0.1, 0.27);
    const diamond = new THREE.Mesh(diamondGeo, wrap);
    diamond.position.y = 0.4 - i * 0.2;
    diamond.rotation.y = Math.PI / 4;
    tsuka.add(diamond);
    scrap.push(diamondGeo);
  }

  // ---- kashira ------------------------------------------------------------
  const kashiraGeo = new THREE.CylinderGeometry(0.185, 0.165, 0.11, 16);
  const kashira = new THREE.Mesh(kashiraGeo, iron);
  kashira.position.y = -1.0;
  scrap.push(kashiraGeo);

  // ---- saya (sarung) ------------------------------------------------------
  const sayaShape = new THREE.Shape();
  sayaShape.moveTo(0.02, -0.1);
  sayaShape.quadraticCurveTo(0.2, 2.4, 0.18, 4.6);
  sayaShape.quadraticCurveTo(0.15, 6.1, 0.06, 6.95);
  sayaShape.lineTo(-0.1, 7.05);
  sayaShape.quadraticCurveTo(-0.02, 6.0, -0.01, 4.6);
  sayaShape.quadraticCurveTo(0.0, 2.4, -0.04, -0.1);
  const sayaGeo = new THREE.ExtrudeGeometry(sayaShape, {
    depth: 0.115,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 26,
  });
  sayaGeo.translate(0, 0.62, -0.0575);
  const saya = new THREE.Mesh(sayaGeo, lacquer);
  scrap.push(sayaGeo);

  const meshes = { saya, habaki, tsuba, tsuka, kashira, blade };
  for (const [id, mesh] of Object.entries(meshes)) {
    const holder = new THREE.Group();
    holder.name = id;
    holder.add(mesh);
    group.add(holder);
    parts[id] = holder;
  }

  group.scale.setScalar(0.9);
  group.position.set(1.95, -1.0, 0.3);
  group.rotation.set(0.05, 0.42, -0.3);

  return {
    group,
    parts,
    dispose() {
      scrap.forEach((item) => item.dispose());
      [steel, iron, brass, lacquer, wrap, hamonMat].forEach((mat) => mat.dispose());
    },
  };
}

export function addKatanaLighting(THREE, scene) {
  const key = new THREE.DirectionalLight(0xfff3e0, 2.4);
  key.position.set(5, 7, 8);
  const rim = new THREE.PointLight(0xd0342c, 55, 34, 2);
  rim.position.set(-7, 2, 3);
  const fill = new THREE.HemisphereLight(0xd9c9b6, 0x241f1a, 0.85);
  scene.add(key, rim, fill);
  return { lights: [key, rim, fill] };
}
