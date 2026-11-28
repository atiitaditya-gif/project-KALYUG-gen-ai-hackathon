/** 3D view of the air: a particle cloud whose density, speed and colour follow the AQI. */
import { particleProfile } from "./aqi.js";

const MAX = 3000;

export function createAirScene(container) {
  const THREE = window.THREE;
  if (!THREE) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 9;

  const positions = new Float32Array(MAX * 3);
  for (let i = 0; i < MAX; i++) {
    const r = 5 * Math.cbrt(Math.random());
    const t = Math.random() * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    positions.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)], i * 3);
  }
  const base = positions.slice();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ size: 0.12, transparent: true, depthWrite: false });
  const cloud = new THREE.Points(geometry, material);
  scene.add(cloud);
  container.appendChild(renderer.domElement);

  let profile = particleProfile(0);
  let frame = 0;
  let time = 0;

  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  function draw() {
    time += 1;
    cloud.rotation.y += profile.speed;
    const arr = geometry.attributes.position.array;
    for (let i = 0; i < profile.count * 3; i++) {
      arr[i] = base[i] + Math.sin(time * 0.05 + i) * profile.jitter * 40;
    }
    geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
    if (!reduced) frame = requestAnimationFrame(draw);
  }

  return {
    update(aqi, color) {
      profile = particleProfile(aqi);
      material.color.set(color);
      material.opacity = profile.opacity;
      geometry.setDrawRange(0, profile.count);
      cancelAnimationFrame(frame);
      draw();
    },
  };
}
