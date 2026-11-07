"use client";

// sofa-app/components/VideoWall.tsx
// 2x2 video wall: four thin-bezel 55" panels, one blue desktop spread across all four,
// wall brackets, hanging cables, soft screen glow on the wall.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildOriginalVideoWall } from '../models/library/videoWall';
import { disposeModelResources } from '../disposeModelResources';

/* ------------------------------------------------------------------ */
/* One 16:9 desktop image that is split across the four screens        */
export default function VideoWall() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#dcdcd8");

    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 60);
    camera.position.set(-3.4, 1.7, 3.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;

    const key = new THREE.DirectionalLight(0xffffff, 1.0);
    key.position.set(-2.5, 4, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 20 });
    scene.add(key);

    /* ---- room ---- */
    const wallMat = new THREE.MeshStandardMaterial({ color: "#e8e8e4", roughness: 0.95 });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), wallMat);
    wall.position.set(0, 1.6, 0);
    wall.receiveShadow = true;
    scene.add(wall);

    const floorMat = new THREE.MeshStandardMaterial({ color: "#b9b6af", roughness: 0.8 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 4.9;
    floor.receiveShadow = true;
    scene.add(floor);

    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.1, 0.02),
      new THREE.MeshStandardMaterial({ color: "#f4f4f1", roughness: 0.7 })
    );
    skirt.position.set(0, 0.05, 0.01);
    skirt.receiveShadow = true;
    scene.add(skirt);

    /* ---- video wall ---- */
    scene.add(buildOriginalVideoWall());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.5, 0);
    controls.enableDamping = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 9;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    const ro = new ResizeObserver(() => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    });
    ro.observe(mount);

    let raf = 0;
    const tick = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      disposeModelResources(scene);
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
