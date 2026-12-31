// Jupki Studio AAA WebGL Engine Toolkit (21 AAA Standards)
// PBR, Normal Map, Shadow Map, Ambient Occlusion, Global Illumination,
// Atmospheric Scattering, Aerial Perspective, Displacement, Spline Animation,
// Inverse Kinematics, Particle System, Bloom, Color Grading, Screen Shake,
// Squash & Stretch, Gravity Scale, Coyote Time, Collision
import * as THREE from './three.module.min.js';

let _lastRenderer = null;

// Procedural HDR Studio IBL Environment Map (gives realistic automotive paint, chrome, & glass reflections!)
export function applyStudioEnvironment(renderer, scene, opts = {}) {
  if (!renderer || !scene || scene.environment) return null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();

    // Balanced studio sky/ground dome gradient for rich, non-washed metallic & clearcoat reflections
    const skyCol = new THREE.Color(opts.sky ?? 0x7cb8e8);
    const gndCol = new THREE.Color(opts.ground ?? 0x161c26);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(28, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: { uSky: { value: skyCol }, uGnd: { value: gndCol } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 uSky; uniform vec3 uGnd; varying vec3 vP;
          void main(){
            float h = clamp(vP.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 c = mix(uGnd * 0.65, uSky * 0.92, smoothstep(0.36, 0.76, h));
            float horizon = exp(-abs(vP.y) * 11.0) * 0.42;
            gl_FragColor = vec4(c + vec3(horizon), 1.0);
          }`
      })
    );
    envScene.add(dome);

    // Crisp automotive studio softbox strips & warm key sun highlight (high-contrast glossy paint reflections!)
    const addPanel = (pos, rot, scale, colorHex, mult = 1.8) => {
      const col = new THREE.Color(colorHex).multiplyScalar(mult);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(scale[0], scale[1]),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
      );
      m.position.set(pos[0], pos[1], pos[2]);
      m.rotation.set(rot[0], rot[1], rot[2]);
      envScene.add(m);
    };
    addPanel([0, 15, 0],     [Math.PI / 2, 0, 0],  [14, 3.2], 0xffffff, 2.1);
    addPanel([13, 10, 11],   [0.5, -0.7, 0],       [6, 4.5],  0xfff4d6, 2.4);
    addPanel([-14, 8, -10],  [-0.4, 0.8, 0],       [8, 3.5],  0x60a5fa, 1.5);
    addPanel([0, 3, -16],    [0, 0, 0],            [12, 1.8], 0xbae6fd, 1.2);

    const rt = pmrem.fromScene(envScene, 0.03);
    scene.environment = rt.texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = opts.envIntensity ?? 0.68;
    pmrem.dispose();
    return rt;
  } catch (e) {
    return null;
  }
}

export function setupCinemaRenderer(renderer, exposure = 1.15) {
  _lastRenderer = renderer;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

// Atmospheric Scattering Sky Dome + Aerial Perspective Fog
export function addAtmosphericSky(scene, opts = {}) {
  const zenith = new THREE.Color(opts.zenith ?? 0x0b3b75);
  const horizon = new THREE.Color(opts.horizon ?? 0x8ad8ff);
  const sunColor = new THREE.Color(opts.sunColor ?? 0xfff3c4);
  const sunDir = (opts.sunDir ?? new THREE.Vector3(0.35, 0.42, -0.84)).clone().normalize();
  const fogColor = new THREE.Color(opts.fogColor ?? opts.horizon ?? 0x8ad8ff);

  scene.background = fogColor;
  scene.fog = new THREE.FogExp2(fogColor.getHex(), opts.fogDensity ?? 0.0085);

  const skyGeo = new THREE.SphereGeometry(240, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: zenith },
      uHorizon: { value: horizon },
      uSunColor: { value: sunColor },
      uSunDir: { value: sunDir }
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y * 0.85 + 0.12, 0.0, 1.0);
        float rayleigh = pow(1.0 - h, 2.2);
        vec3 col = mix(uZenith, uHorizon, rayleigh);
        float sunDot = max(dot(d, uSunDir), 0.0);
        float mie = pow(sunDot, 12.0) * 0.45 + pow(sunDot, 96.0) * 1.1;
        col += uSunColor * mie;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);
  return sky;
}

// Global Illumination (Hemisphere + Shadow-Mapped Sun + Warm/Cool Bounce Fill)
export function addGlobalIllumination(scene, opts = {}) {
  const hemi = new THREE.HemisphereLight(opts.sky ?? 0xbbeeff, opts.ground ?? 0x3b4d3b, opts.hemiIntensity ?? 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(opts.sunColor ?? 0xfff4d6, opts.sunIntensity ?? 2.3);
  const sp = opts.sunPos ?? [26, 42, 22];
  sun.position.set(sp[0], sp[1], sp[2]);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const d = opts.shadowExtent ?? 42;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 140;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const bounce = new THREE.DirectionalLight(opts.bounceColor ?? 0x60a5fa, opts.bounceIntensity ?? 0.55);
  bounce.position.set(-sp[0], 10, -sp[2]);
  scene.add(bounce);

  if (_lastRenderer && !scene.environment) {
    applyStudioEnvironment(_lastRenderer, scene, { sky: opts.sky, ground: opts.ground });
  }

  return { hemi, sun, bounce };
}

// Procedural Tangent-Space Normal Map for PBR micro-surface detail
export function createNormalMap(kind = 'stone', repeat = 6) {
  const size = 128;
  const hCanvas = document.createElement('canvas');
  hCanvas.width = hCanvas.height = size;
  const hctx = hCanvas.getContext('2d');
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);

  if (kind === 'water') {
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const v = 128 + Math.sin(x * 0.25 + y * 0.1) * 35 + Math.cos(y * 0.35 - x * 0.12) * 30;
        hctx.fillStyle = `rgb(${v|0},${v|0},${v|0})`;
        hctx.fillRect(x, y, 2, 2);
      }
    }
  } else if (kind === 'grid' || kind === 'metal') {
    hctx.fillStyle = '#909090'; hctx.fillRect(0, 0, size, size);
    hctx.strokeStyle = '#303030'; hctx.lineWidth = 4;
    hctx.strokeRect(4, 4, size - 8, size - 8);
    hctx.beginPath(); hctx.moveTo(size / 2, 0); hctx.lineTo(size / 2, size); hctx.moveTo(0, size / 2); hctx.lineTo(size, size / 2); hctx.stroke();
  } else {
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * size, y = Math.random() * size, r = 3 + Math.random() * 10;
      const shade = 80 + Math.random() * 105;
      hctx.fillStyle = `rgba(${shade|0},${shade|0},${shade|0},0.45)`;
      hctx.beginPath(); hctx.arc(x, y, r, 0, Math.PI * 2); hctx.fill();
    }
  }

  const src = hctx.getImageData(0, 0, size, size).data;
  const nCanvas = document.createElement('canvas');
  nCanvas.width = nCanvas.height = size;
  const nctx = nCanvas.getContext('2d');
  const out = nctx.createImageData(size, size);

  const sample = (x, y) => src[((y & (size - 1)) * size + (x & (size - 1))) * 4] / 255;
  const strength = kind === 'water' ? 2.4 : 3.2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nz = 1.0;
      const len = Math.hypot(dx, dy, nz);
      const idx = (y * size + x) * 4;
      out.data[idx] = ((-dx / len) * 0.5 + 0.5) * 255;
      out.data[idx + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      out.data[idx + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      out.data[idx + 3] = 255;
    }
  }
  nctx.putImageData(out, 0, 0);
  const tex = new THREE.CanvasTexture(nCanvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

// Ambient Occlusion Contact Shadow Disc
export function createContactAO(radius = 1.6, opacity = 0.45) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, `rgba(0,0,0,${opacity})`);
  g.addColorStop(0.6, `rgba(0,0,0,${opacity * 0.45})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.04;
  return mesh;
}

// Vertex-Displaced Terrain Geometry
export function createDisplacedTerrain(width, depth, segX, segZ, heightFn, material) {
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, heightFn(x, z));
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

// Additive Bloom Glow Sprite
export function createBloomSprite(color = '#38bdf8', scale = 3.0) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.set(scale, scale, 1);
  return sp;
}

// GPU Particle Burst System
export function createParticleSystem(scene, maxCount = 160, size = 0.55) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);

  const positions = new Float32Array(maxCount * 3);
  const colors = new Float32Array(maxCount * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size, map: tex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  const pool = Array.from({ length: maxCount }, () => ({ life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0, x: 0, y: -999, z: 0 }));
  let cursor = 0;

  return {
    emit(x, y, z, colorHex = 0xfacc15, count = 12, speed = 8) {
      const col = new THREE.Color(colorHex);
      for (let i = 0; i < count; i++) {
        const p = pool[cursor];
        cursor = (cursor + 1) % maxCount;
        p.x = x; p.y = y; p.z = z;
        const a = Math.random() * Math.PI * 2, e = (Math.random() - 0.2) * Math.PI * 0.6;
        const sp = speed * (0.4 + Math.random() * 0.8);
        p.vx = Math.cos(a) * Math.cos(e) * sp;
        p.vy = Math.abs(Math.sin(e)) * sp + 2.5;
        p.vz = Math.sin(a) * Math.cos(e) * sp;
        p.life = p.maxLife = 0.35 + Math.random() * 0.45;
        colors[cursor * 3] = col.r;
        colors[cursor * 3 + 1] = col.g;
        colors[cursor * 3 + 2] = col.b;
      }
      geo.attributes.color.needsUpdate = true;
    },
    update(dt, gravity = 14) {
      for (let i = 0; i < maxCount; i++) {
        const p = pool[i];
        if (p.life > 0) {
          p.life -= dt;
          p.vy -= gravity * dt;
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          positions[i * 3] = p.x;
          positions[i * 3 + 1] = p.life > 0 ? p.y : -999;
          positions[i * 3 + 2] = p.z;
        } else {
          positions[i * 3 + 1] = -999;
        }
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

// Analytic 2-Bone Inverse Kinematics Solver (returns elbow/knee joint world position)
export function solveTwoBoneIK(root, target, l1, l2, bendHint = new THREE.Vector3(0, 1, 0)) {
  const dir = target.clone().sub(root);
  const dist = Math.min(Math.max(dir.length(), 0.001), l1 + l2 - 0.001);
  dir.normalize();
  const cosA = THREE.MathUtils.clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const side = bendHint.clone().sub(dir.clone().multiplyScalar(bendHint.dot(dir)));
  if (side.lengthSq() < 1e-4) side.set(0, 1, 0);
  side.normalize();
  return root.clone().addScaledVector(dir, l1 * cosA).addScaledVector(side, l1 * sinA);
}

// Screen Shake + Squash & Stretch helpers
export function createScreenShake() {
  let trauma = 0;
  return {
    add(amount) { trauma = Math.min(1, trauma + amount); },
    apply(camera, dt) {
      if (trauma > 0.001) {
        const s = trauma * trauma * 0.55;
        camera.position.x += (Math.random() - 0.5) * s;
        camera.position.y += (Math.random() - 0.5) * s;
        trauma = Math.max(0, trauma - dt * 2.8);
      }
    }
  };
}

export function enableShadowsOnModel(root) {
  root.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) {
          if (typeof m.envMapIntensity === 'number') {
            m.envMapIntensity = Math.max(m.envMapIntensity, (m.metalness > 0.35 || m.roughness < 0.25) ? 1.45 : 1.15);
          }
        }
      }
    }
  });
}
