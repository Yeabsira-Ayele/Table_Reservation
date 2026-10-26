// components/kitchen/House.ts
// PART 1 - THE HOUSE: floor, ceiling, walls, window wall + garden view, sun,
// ceiling downlights, window pendants, oak post, slatted wall and display shelves.
import * as THREE from "three";
import { Ctx, ROOM, box, canvasTex, cyl, rng } from "./shared";

export function buildHouse({ scene, keep, mats }: Ctx) {
  const { X0, X1, Z0, Z1, H } = ROOM;
  const { wallMat, ceilMat, floorMat, black, white, glassMat, glowMat, oakBar, leaf } = mats;

  /* ---------- sun ---------- */
  const sun = new THREE.DirectionalLight(0xffd9a0, 2.2);
  sun.position.set(-9, 5, 3);
  sun.target.position.set(0, 0.5, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, far: 30 });
  scene.add(sun, sun.target);

  /* ---------- floor / ceiling / walls ---------- */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  floor.receiveShadow = true;
  scene.add(floor);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
  scene.add(ceil);

  const back = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, H), wallMat);
  back.position.set((X0 + X1) / 2, H / 2, Z0);
  back.receiveShadow = true;
  scene.add(back);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(Z1 - Z0, H), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(X1, H / 2, (Z0 + Z1) / 2);
  scene.add(rightWall);

  /* ---------- window wall (left): glass + mullions + garden backdrop ---------- */
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(Z1 - Z0, 3.1), glassMat);
  glass.rotation.y = Math.PI / 2;
  glass.position.set(X0, 1.65, (Z0 + Z1) / 2);
  scene.add(glass);
  for (let z = Z0; z <= Z1 + 0.01; z += 1.57) scene.add(box(0.07, H, 0.07, black, X0, H / 2, z, false));
  scene.add(box(0.07, 0.07, Z1 - Z0, black, X0, 3.15, (Z0 + Z1) / 2, false));
  scene.add(box(0.07, 0.2, Z1 - Z0, wallMat, X0, 0.1, (Z0 + Z1) / 2, false));
  scene.add(box(0.07, 0.45, Z1 - Z0, wallMat, X0, 3.375, (Z0 + Z1) / 2, false));

  const gardenTex = keep(
    canvasTex(1024, 512, (g) => {
      const r = rng(12);
      const sky = g.createLinearGradient(0, 0, 0, 512);
      sky.addColorStop(0, "#f4f1d8");
      sky.addColorStop(1, "#c8d59a");
      g.fillStyle = sky;
      g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 260; i++) {
        const x = r() * 1024,
          y = r() * 400,
          rad = 20 + r() * 60;
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        const t = r();
        gr.addColorStop(0, t > 0.5 ? "rgba(70,120,40,0.7)" : "rgba(130,160,60,0.6)");
        gr.addColorStop(1, "rgba(120,150,60,0)");
        g.fillStyle = gr;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    })
  );
  const garden = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), keep(new THREE.MeshBasicMaterial({ map: gardenTex, toneMapped: false })));
  garden.rotation.y = Math.PI / 2;
  garden.position.set(X0 - 3, 3.2, 1.3);
  scene.add(garden);

  /* ---------- ceiling downlights over the dining floor ---------- */
  const spot = (x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), glowMat);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    scene.add(m);
  };
  for (const x of [-4, -2, 0, 2, 4]) for (const z of [0.5, 2.5, 4.5]) spot(x, H - 0.005, z);

  /* ---------- pendant lamps by the window ---------- */
  const shadeMat = keep(new THREE.MeshStandardMaterial({ color: "#1b1b1c", side: THREE.DoubleSide, roughness: 0.5 }));
  for (const z of [0.4, 2.6]) {
    scene.add(cyl(0.004, 0.004, 1.3, black, -4.4, H - 0.65, z, 6));
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), shadeMat);
    shade.position.set(-4.4, H - 1.4, z);
    shade.castShadow = true;
    scene.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), glowMat);
    bulb.position.set(-4.4, H - 1.47, z);
    scene.add(bulb);
  }

  /* ---------- oak post, slatted wall, right-hand display shelves ---------- */
  scene.add(box(0.14, H, 0.3, oakBar, 3.28, H / 2, Z0 + 0.2));

  const dummy = new THREE.Object3D();
  const wslatGeo = keep(new THREE.BoxGeometry(3.2, 0.075, 0.05)); // long side runs along x
  const slats = new THREE.InstancedMesh(wslatGeo, oakBar, 33);
  const r2 = rng(71);
  for (let i = 0; i < 33; i++) {
    dummy.position.set(4.95, 0.12 + i * 0.105, Z0 + 0.03 + r2() * 0.04);
    dummy.updateMatrix();
    slats.setMatrixAt(i, dummy.matrix);
  }
  slats.castShadow = slats.receiveShadow = true;
  scene.add(slats);

  for (const y of [1.65, 2.05]) {
    scene.add(box(0.95, 0.04, 0.3, oakBar, 3.85, y, Z0 + 0.2));
    for (let i = 0; i < 4; i++) scene.add(cyl(0.11 - i * 0.004, 0.1, 0.016, white, 3.7 + (i % 2) * 0.01, y + 0.03 + i * 0.016, Z0 + 0.2, 28));
    scene.add(cyl(0.025, 0.03, 0.2, glassMat, 4.1, y + 0.12, Z0 + 0.2, 10));
    scene.add(cyl(0.025, 0.03, 0.18, black, 4.2, y + 0.11, Z0 + 0.2, 10));
  }
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 1), leaf);
    s.position.set(3.55 + (i % 3) * 0.06, 2.25 + (i % 4) * 0.05 - i * 0.02, Z0 + 0.2 + Math.sin(i) * 0.05);
    scene.add(s);
  }
}
