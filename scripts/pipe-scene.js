import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// The same centreline drives the machined shell, the water and the entrained bubbles.
const centreline = new THREE.CatmullRomCurve3([
  [-2.9, -.85], [-1.45, -.85], [-.65, -.62], [-.22, .08],
  [.08, .84], [.67, 1.16], [1.45, 1.18], [2.75, 1.18],
].map(([x, y]) => new THREE.Vector3(x, y, 0)));

function sweep(radius, startAngle, endAngle) {
  const positions = [], uvs = [], indices = [];
  const slices = 80, sides = 40;
  for (let i = 0; i <= slices; i++) {
    const u = i / slices;
    const p = centreline.getPointAt(u);
    const t = centreline.getTangentAt(u);
    for (let j = 0; j <= sides; j++) {
      const a = THREE.MathUtils.lerp(startAngle, endAngle, j / sides);
      positions.push(p.x - t.y * Math.cos(a) * radius, p.y + t.x * Math.cos(a) * radius, Math.sin(a) * radius);
      uvs.push(u, a / (2 * Math.PI));
      if (i < slices && j < sides) {
        const k = i * (sides + 1) + j;
        indices.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const vertexShader = `
varying vec2 surfaceUV;
varying vec3 normalView;
varying vec3 eye;
uniform float time;
void main() {
  surfaceUV = uv;
  float wave = sin(uv.x * 52.0 - time * 3.5 + sin(uv.y * 18.0)) * 0.008;
  vec4 viewPosition = modelViewMatrix * vec4(position + normal * wave, 1.0);
  normalView = normalize(normalMatrix * normal);
  eye = normalize(-viewPosition.xyz);
  gl_Position = projectionMatrix * viewPosition;
}`;
const fragmentShader = `
varying vec2 surfaceUV;
varying vec3 normalView;
varying vec3 eye;
uniform float time;
uniform vec3 tint;
void main() {
  vec2 uv = surfaceUV;
  vec2 drift = vec2(uv.x * 83.0 - time * 4.1, uv.y * 41.0);
  drift += vec2(sin(drift.y * .31 + time * .3), cos(drift.x * .23)) * 1.4;
  float a = sin(drift.x + 1.6 * sin(drift.y + drift.x * .14));
  float b = sin(drift.y * 1.47 + 2.5 * sin(drift.x * .61));
  float caustic = exp(-10.0 * abs(a + b)) + .35 * exp(-16.0 * abs(sin(drift.x * 1.7 + b) - a));
  vec3 n = normalize(normalView + vec3(.065*a, .075*b, 0.0));
  vec3 reflected = reflect(-normalize(eye), n);
  float fresnel = pow(1.0 - abs(dot(n, normalize(eye))), 3.0);
  float softbox = smoothstep(.75,.99, reflected.y) + .7 * pow(max(0.0, dot(reflected,normalize(vec3(-.7,.2,.8)))),20.0);
  float depth = .38 + .42 * abs(n.y) + .06 * sin(drift.x + b);
  vec3 colour = tint * depth + vec3(.10,.46,.69) * caustic + vec3(.78,.90,1.0) * (softbox*.63 + fresnel*.72);
  gl_FragColor = vec4(colour, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function mountPipe(canvas, onLoss) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe1e6ec);
  const studio = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, .035);
  scene.environment = environment.texture;
  studio.dispose();
  generator.dispose();
  const shadowMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'varying vec2 v; void main(){vec2 p=(v-.5)*2.0; gl_FragColor=vec4(.08,.13,.18,.19*exp(-4.5*dot(p,p))*(1.0-smoothstep(.8,1.0,length(p))));}',
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.3), shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.64;
  scene.add(shadow);
  const camera = new THREE.PerspectiveCamera(30, 1, .05, 100);
  const pipe = new THREE.Group();
  scene.add(pipe);
  const metal = new THREE.MeshStandardMaterial({ color: 0xc2ccd5, metalness: 1, roughness: .20, side: THREE.DoubleSide });
  const edgeMetal = new THREE.MeshStandardMaterial({ color: 0xb4bdc7, metalness: .94, roughness: .31 });
  const back = new THREE.Mesh(sweep(.53, 2.67, Math.PI * 2 + .40), metal);
  const cover = new THREE.Mesh(sweep(.53, .40, 2.67), metal);
  pipe.add(back, cover);

  const water = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, side: THREE.DoubleSide,
    uniforms: { time: { value: 0 }, tint: { value: new THREE.Color(0x187fdf) } },
  });
  pipe.add(new THREE.Mesh(sweep(.46, 0, 2 * Math.PI), water));
  const zAxis = new THREE.Vector3(0, 0, 1);
  for (const [u, large] of [[.012, true], [.12, false], [.85, false], [.985, true]]) {
    const fitting = new THREE.Group();
    fitting.position.copy(centreline.getPointAt(u));
    fitting.quaternion.setFromUnitVectors(zAxis, centreline.getTangentAt(u));
    const outer = large ? .70 : .56;
    const ring = new THREE.Shape();
    ring.absarc(0, 0, outer, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, .46, 0, Math.PI * 2, true);
    ring.holes.push(hole);
    const flange = new THREE.ExtrudeGeometry(ring, { depth: large ? .13 : .055, bevelEnabled: true, bevelThickness: .014, bevelSize: .014, bevelSegments: 2, curveSegments: 36 });
    fitting.add(new THREE.Mesh(flange, metal));
    if (large) {
      const head = new THREE.CylinderGeometry(.055, .055, .21, 6);
      head.rotateX(Math.PI / 2);
      for (let i = 0; i < 10; i++) {
        const angle = i * Math.PI / 5;
        const bolt = new THREE.Mesh(head, edgeMetal);
        bolt.position.set(Math.cos(angle) * .62, Math.sin(angle) * .62, .07);
        fitting.add(bolt);
      }
    }
    pipe.add(fitting);
  }

  const obstruction = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 1),
    new THREE.MeshStandardMaterial({ color: 0x665644, roughness: .92 }));
  obstruction.position.copy(centreline.getPointAt(.43));
  obstruction.position.z = .25;
  pipe.add(obstruction);
  const leak = new THREE.Group();
  const droplet = new THREE.SphereGeometry(.044, 10, 8);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x52b6fc, metalness: .2, roughness: .08, clearcoat: 1 });
  for (let i = 0; i < 9; i++) leak.add(new THREE.Mesh(droplet, glass));
  pipe.add(leak);
  const bubbles = new THREE.InstancedMesh(droplet, glass, 36);
  pipe.add(bubbles);
  const bubble = new THREE.Object3D();
  const point = new THREE.Vector3();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x91a2b8, 2.5));
  const key = new THREE.DirectionalLight(0xffffff, 3);
  key.position.set(-2, 5, 4);
  scene.add(key);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let focus = 0, zoom = 0;
  let frame = 0, previous = 0, time = 0, mode = 'supply', rotation = 0;
  let inView = true, paused = motion.matches, disposed = false;
  function render(now) {
    frame = 0;
    if (disposed || !inView || document.hidden) return;
    const dt = previous ? Math.min(.05, (now - previous) / 1000) : 0;
    previous = now;
    if (!paused) time += dt * (mode === 'blockage' ? .32 : 1);
    water.uniforms.time.value = time;
    const rect = canvas.getBoundingClientRect();
    const travel = motion.matches ? 0 : THREE.MathUtils.clamp(-rect.top / Math.max(1, rect.height), 0, 1);
    const desiredFocus = mode === 'leak' ? -1.25 : mode === 'blockage' ? -.35 : mode === 'heat' ? .85 : 0;
    const blend = paused || motion.matches ? 1 : 1 - Math.exp(-dt * 4);
    focus += (desiredFocus - focus) * blend;
    zoom += ((mode === 'supply' ? 0 : 1.4) - zoom) * blend;
    const orbit = -.42 + rotation + travel * .8;
    const distance = Math.max(7.1, 12.7 / camera.aspect) - travel * .6 - zoom;
    camera.position.set(focus + Math.sin(orbit) * distance, 2.2 + travel * 1.7, Math.cos(orbit) * distance);
    camera.lookAt(focus, .16, 0);
    for (let i = 0; i < bubbles.count; i++) {
      const u = (i / bubbles.count + time * .12) % 1;
      centreline.getPointAt(u, point);
      bubble.position.set(point.x, point.y + .18 * Math.sin(i * 1.9), .40 + .035 * Math.sin(time * 2 + i));
      bubble.scale.setScalar(.42 + .25 * (1 + Math.sin(i)));
      bubble.updateMatrix();
      bubbles.setMatrixAt(i, bubble.matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;
    leak.children.forEach((drop, i) => {
      const fraction = (i / 9 + time * .9) % 1;
      drop.position.set(-1.4 + fraction * .12, -1.30 - fraction * fraction * 1.0, .16);
      drop.scale.set(1, 1 + fraction, 1);
    });
    renderer.render(scene, camera);
    if (!paused) frame = requestAnimationFrame(render);
  }
  function invalidate() {
    if (!frame && !disposed && inView && !document.hidden) frame = requestAnimationFrame(render);
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    invalidate();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    previous = 0;
    invalidate();
  });
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', invalidate);
  window.addEventListener('scroll', invalidate, { passive: true });
  function setMode(next) {
    mode = next;
    leak.visible = mode === 'leak';
    obstruction.visible = mode === 'blockage';
    water.uniforms.tint.value.set(mode === 'heat' ? 0xee6736 : 0x1075d3);
    invalidate();
  }
  function lost(event) { event.preventDefault(); onLoss(); }
  canvas.addEventListener('webglcontextlost', lost);
  setMode('supply');
  resize();
  return {
    setMode,
    setPaused(value) { paused = value; previous = 0; invalidate(); },
    setRotation(value) { rotation = value * Math.PI / 180; invalidate(); },
    setOpen(value) { cover.visible = !value; invalidate(); },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', invalidate);
      window.removeEventListener('scroll', invalidate);
      canvas.removeEventListener('webglcontextlost', lost);
      const resources = new Set();
      pipe.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        if (object.material) resources.add(object.material);
      });
      resources.forEach(resource => resource.dispose());
      bubbles.dispose();
      shadow.geometry.dispose();
      shadowMaterial.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
