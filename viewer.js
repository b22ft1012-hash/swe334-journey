// 3D кофены аяга — гуравдагч этгээдийн загвар ашиглаагүй, геометрийг кодоор үүсгэсэн.
// Зөвхөн зочин "3D-ээр харах" дарахад dynamic import-оор ачаалагдана.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const HOME = new THREE.Vector3(4.6, 2.8, 6.4);
const TARGET = new THREE.Vector3(0, 0.75, 0);

export function mountViewer(container, { reduceMotion = false, onContextLost } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // pixel ratio хязгаар
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Эргүүлж болох 3D кофены аяга. Сум товчоор эргүүлж, + ба − товчоор ойртуулж, R товчоор анхны байрлалд оруулна.");
  container.append(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070605);
  scene.fog = new THREE.Fog(0x070605, 8, 14);

  const camera = new THREE.PerspectiveCamera(35, container.clientWidth / container.clientHeight, 0.1, 50);
  camera.position.copy(HOME);

  // --- Гэрэл ---
  scene.add(new THREE.HemisphereLight(0xffe9d6, 0x0a0806, 0.25));
  const key = new THREE.DirectionalLight(0xfff1e0, 1.5);
  key.position.set(3, 5, 2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);   // текстур/shadow хэмжээ хязгаар
  key.shadow.camera.near = 1; key.shadow.camera.far = 15;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff9a3c, 1.6);
  rim.position.set(-4, 2.5, -3);
  scene.add(rim);

  // --- Материал ---
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xf1ece4, roughness: 0.28, metalness: 0.0 });
  const coffeeMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.15, metalness: 0.0 });
  const crema = new THREE.MeshStandardMaterial({ color: 0xb07a4a, roughness: 0.5 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x050404, roughness: 0.95 });

  const cup = new THREE.Group();

  // Аяга: lathe (профилийг эргүүлж үүсгэнэ)
  const profile = [
    [0, 0], [0.55, 0], [0.62, 0.04], [0.72, 0.35], [0.86, 0.95], [0.92, 1.4], [0.95, 1.46],
    [0.89, 1.46], [0.84, 1.35], [0.79, 0.95], [0.66, 0.4], [0.5, 0.12], [0, 0.12]
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), ceramic);
  body.castShadow = true; body.receiveShadow = true;
  cup.add(body);

  // Бариул
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 24, 64, Math.PI * 1.25), ceramic);
  handle.position.set(0.95, 0.78, 0);
  handle.rotation.z = -Math.PI * 0.62;
  handle.castShadow = true;
  cup.add(handle);

  // Кофе ба крем
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.83, 64), coffeeMat);
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 1.28;
  cup.add(coffee);
  const foam = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.42, 64), crema);
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 1.285;
  cup.add(foam);

  // Таваг
  const saucerProfile = [[0, 0], [1.5, 0.0], [1.62, 0.1], [1.66, 0.16], [1.58, 0.16], [1.1, 0.08], [0.6, 0.1], [0, 0.1]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerProfile, 96), ceramic);
  saucer.castShadow = true; saucer.receiveShadow = true;
  cup.position.y = 0.1;

  const floor = new THREE.Mesh(new THREE.CircleGeometry(8, 64), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  const model = new THREE.Group();
  model.add(saucer, cup);
  scene.add(model, floor);

  // --- Controls ---
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TARGET);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 9;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.autoRotate = !reduceMotion;   // reduced motion үед автомат хөдөлгөөнгүй
  controls.autoRotateSpeed = 0.8;
  controls.update();

  function reset() {
    camera.position.copy(HOME);
    controls.target.copy(TARGET);
    controls.update();
  }

  // Keyboard
  const onKey = (e) => {
    const step = 0.15;
    const offset = camera.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    let handled = true;
    if (e.key === "ArrowLeft") sph.theta -= step;
    else if (e.key === "ArrowRight") sph.theta += step;
    else if (e.key === "ArrowUp") sph.phi = Math.max(0.2, sph.phi - step);
    else if (e.key === "ArrowDown") sph.phi = Math.min(Math.PI * 0.48, sph.phi + step);
    else if (e.key === "+" || e.key === "=") sph.radius = Math.max(3, sph.radius - 0.4);
    else if (e.key === "-" || e.key === "_") sph.radius = Math.min(9, sph.radius + 0.4);
    else if (e.key === "r" || e.key === "R") { reset(); handled = true; e.preventDefault(); return; }
    else handled = false;
    if (handled) {
      e.preventDefault();
      controls.autoRotate = false;
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sph));
      controls.update();
    }
  };
  canvas.addEventListener("keydown", onKey);
  const stopAuto = () => { controls.autoRotate = false; };
  canvas.addEventListener("pointerdown", stopAuto);

  // Resize
  const onResize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // Десктопд аягыг текстийн баруун тал руу шилжүүлнэ (камерын view offset)
    if (w > 900) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  onResize();
  const ro = new ResizeObserver(onResize);
  ro.observe(container);

  // Дэлгэцнээс гарахад рендер зогсооно
  let visible = true;
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  io.observe(container);
  const onVisibility = () => { visible = !document.hidden; };
  document.addEventListener("visibilitychange", onVisibility);

  // Context loss
  const onLost = (e) => { e.preventDefault(); if (onContextLost) onContextLost(); };
  canvas.addEventListener("webglcontextlost", onLost);

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    controls.update();
    renderer.render(scene, camera);
  });

  // Teardown: geometry, material, listener бүгдийг цэвэрлэнэ
  function dispose() {
    renderer.setAnimationLoop(null);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("keydown", onKey);
    canvas.removeEventListener("pointerdown", stopAuto);
    canvas.removeEventListener("webglcontextlost", onLost);
    controls.dispose();
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) [].concat(obj.material).forEach((m) => m.dispose());
    });
    renderer.dispose();
    canvas.remove();
  }

  return { canvas, reset, dispose };
}
