'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const OUTER: [number, number][] = [
  [0, 0],
  [0.6, 0],
  [0.64, 0.025],
  [0.62, 0.05],
  [0.5, 0.09],
  [0.28, 0.14],
  [0.12, 0.2],
  [0.075, 0.3],
  [0.058, 0.5],
  [0.055, 0.9],
  [0.065, 1.15],
  [0.12, 1.3],
  [0.3, 1.45],
  [0.58, 1.68],
  [0.88, 2],
  [1.04, 2.35],
  [1.08, 2.7],
  [1.02, 3.1],
  [0.94, 3.45],
  [0.9, 3.62],
];

const INNER: [number, number][] = [
  [0.87, 3.62],
  [0.91, 3.45],
  [0.99, 3.1],
  [1.05, 2.7],
  [1.01, 2.35],
  [0.85, 2],
  [0.55, 1.72],
  [0.28, 1.55],
  [0.1, 1.5],
  [0, 1.48],
];

export default function WineGlass() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e9e7e2');
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.6, 6.5);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const environment = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(renderer);
    const environmentMap = generator.fromScene(environment);
    scene.environment = environmentMap.texture;
    environment.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
    generator.dispose();

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(4, 6, 3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
    fillLight.position.set(-5, 3, -4);
    scene.add(fillLight);

    const points = [...OUTER, ...INNER].map(([radius, height]) => new THREE.Vector2(radius, height));
    const glassGeometry = new THREE.LatheGeometry(points, 128);
    glassGeometry.computeVertexNormals();
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      transmission: 1,
      thickness: 0.12,
      roughness: 0,
      ior: 1.5,
      specularIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 1.6,
      attenuationColor: '#eef4f4',
      attenuationDistance: 4,
      side: THREE.DoubleSide,
    });
    const glass = new THREE.Mesh(glassGeometry, glassMaterial);
    glass.position.y = -1.8;
    glass.castShadow = true;
    scene.add(glass);

    const floorGeometry = new THREE.CircleGeometry(6, 64);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: '#b9b4aa',
      roughness: 0.35,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.81;
    floor.receiveShadow = true;
    scene.add(floor);

    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.target.set(0, 0.2, 0);

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let frame = 0;
    let previousTime = 0;
    const render = (time: number) => {
      glass.rotation.y += Math.min((time - previousTime) / 1000, 0.05) * 0.15;
      previousTime = time;
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      scene.environment = null;
      environmentMap.dispose();
      glassGeometry.dispose();
      glassMaterial.dispose();
      floorGeometry.dispose();
      floorMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="block h-full w-full" aria-label="Rotating wine glass preview" />
    </div>
  );
}
