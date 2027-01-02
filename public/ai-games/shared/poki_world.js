// Jupki Poki-Grade PBR World, Sky, Texture & Lighting Engine
// Brings Unity-URP / Turbo-Drift-Rush visual fidelity to all 3D WebGL games
import * as THREE from './three.module.min.js';

const _texCache = new Map();

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Generate rich 512x512 procedural Albedo + Normal PBR texture pairs
export function getPBRTextures(kind = 'grass', repeatX = 8, repeatY = 8) {
  const key = `${kind}`;
  let base = _texCache.get(key);
  if (!base) {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');

    const h = document.createElement('canvas');
    h.width = h.height = size;
    const hctx = h.getContext('2d');
    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, size, size);

    const rnd = seededRand(kind.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 1337));

    if (kind === 'asphalt' || kind === 'racetrack' || kind === 'city_road' || kind === 'cyber_road') {
      const dark = kind === 'cyber_road' ? '#121526' : (kind === 'racetrack' ? '#2c3038' : '#232730');
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, size, size);
      // Asphalt aggregate speckles
      for (let i = 0; i < 6500; i++) {
        const x = rnd() * size, y = rnd() * size;
        const v = kind === 'cyber_road' ? (24 + rnd() * 34) : (32 + rnd() * 44);
        const s = 1 + rnd() * 2.2;
        ctx.fillStyle = `rgb(${v|0},${(v+2)|0},${(v+6)|0})`;
        ctx.fillRect(x, y, s, s);
        const hv = 100 + rnd() * 65;
        hctx.fillStyle = `rgb(${hv|0},${hv|0},${hv|0})`;
        hctx.fillRect(x, y, s, s);
      }
      // Realistic subtle tire rubber wear streaks
      for (let i = 0; i < 10; i++) {
        const x = (0.15 + rnd() * 0.7) * size;
        ctx.fillStyle = 'rgba(8,10,14,0.22)';
        ctx.fillRect(x, 0, 14 + rnd() * 24, size);
      }
      // Subtle road cracks
      ctx.strokeStyle = 'rgba(10,12,16,0.45)';
      hctx.strokeStyle = '#383838';
      ctx.lineWidth = 1.5; hctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        let x = rnd() * size, y = rnd() * size;
        ctx.beginPath(); hctx.beginPath();
        ctx.moveTo(x, y); hctx.moveTo(x, y);
        for (let k = 0; k < 7; k++) {
          x += (rnd() - 0.5) * 44; y += (rnd() - 0.5) * 44;
          ctx.lineTo(x, y); hctx.lineTo(x, y);
        }
        ctx.stroke(); hctx.stroke();
      }
      if (kind === 'city_road') {
        // Urban asphalt tiles + subtle crosswalk & lane dashes
        ctx.strokeStyle = 'rgba(255,215,64,0.75)';
        ctx.lineWidth = 7;
        ctx.setLineDash([28, 22]);
        ctx.beginPath(); ctx.moveTo(size * 0.5, 0); ctx.lineTo(size * 0.5, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, size * 0.5); ctx.lineTo(size, size * 0.5); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(226,232,240,0.28)';
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, size - 20, size - 20);
      } else if (kind === 'cyber_road') {
        ctx.strokeStyle = 'rgba(56,189,248,0.35)';
        ctx.lineWidth = 3;
        for (let g = 0; g < size; g += 64) {
          ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, size); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(size, g); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(244,114,182,0.55)';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(size * 0.5, 0); ctx.lineTo(size * 0.5, size); ctx.stroke();
      }
    } else if (kind === 'grass') {
      ctx.fillStyle = '#3f8a36';
      ctx.fillRect(0, 0, size, size);
      // Warm & cool lush grass tonal patches (no flat plastic green!)
      for (let i = 0; i < 480; i++) {
        const x = rnd() * size, y = rnd() * size, r = 12 + rnd() * 34;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        const col = rnd() > 0.5 ? 'rgba(92,168,56,0.30)' : 'rgba(38,94,34,0.32)';
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      // Crisp grass blades & wildflowers
      for (let i = 0; i < 3200; i++) {
        const x = rnd() * size, y = rnd() * size;
        const shade = rnd();
        ctx.strokeStyle = shade > 0.65 ? '#6ec445' : (shade > 0.3 ? '#3b7f2f' : '#265c20');
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 5, y - 5 - rnd() * 7); ctx.stroke();
        const hv = 100 + rnd() * 85;
        hctx.fillStyle = `rgb(${hv|0},${hv|0},${hv|0})`;
        hctx.fillRect(x, y, 2, 5);
      }
    } else if (kind === 'savanna_sand') {
      ctx.fillStyle = '#d49a52';
      ctx.fillRect(0, 0, size, size);
      // Wind-swept African savanna sand ripples & reddish dirt patches
      for (let y = 0; y < size; y += 3) {
        const wave = Math.sin((y / size) * Math.PI * 20) * 14 + Math.cos((y / size) * Math.PI * 8) * 8;
        const r = Math.min(255, Math.max(0, 212 + wave));
        const g = Math.min(255, Math.max(0, 152 + wave * 0.8));
        const b = Math.min(255, Math.max(0, 82 + wave * 0.5));
        ctx.fillStyle = `rgb(${r|0},${g|0},${b|0})`;
        ctx.fillRect(0, y, size, 3);
        const hv = 128 + wave * 3.2;
        hctx.fillStyle = `rgb(${hv|0},${hv|0},${hv|0})`;
        hctx.fillRect(0, y, size, 3);
      }
      for (let i = 0; i < 420; i++) {
        const x = rnd() * size, y = rnd() * size, r = 8 + rnd() * 28;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(166,94,42,0.22)' : 'rgba(238,196,120,0.24)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      // Small savanna pebbles & dry grass specks
      for (let i = 0; i < 1600; i++) {
        const x = rnd() * size, y = rnd() * size, s = 1 + rnd() * 2.5;
        ctx.fillStyle = rnd() > 0.7 ? '#8c5a2b' : '#b88240';
        ctx.fillRect(x, y, s, s);
      }
    } else if (kind === 'mech_hex') {
      ctx.fillStyle = '#131d31';
      ctx.fillRect(0, 0, size, size);
      // Armored metallic sci-fi deck panels + recessed bolts + glowing cyan circuit conduits
      const step = 64;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const v = 18 + ((x + y) % 128 === 0 ? 8 : 0);
          ctx.fillStyle = `rgb(${v},${v + 12},${v + 28})`;
          ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
          hctx.fillStyle = '#a8a8a8';
          hctx.fillRect(x + 3, y + 3, step - 6, step - 6);
          hctx.strokeStyle = '#383838'; hctx.lineWidth = 4;
          hctx.strokeRect(x + 2, y + 2, step - 4, step - 4);
          // Corner rivets
          ctx.fillStyle = '#334155';
          for (const [rx, ry] of [[8,8],[step-8,8],[8,step-8],[step-8,step-8]]) {
            ctx.beginPath(); ctx.arc(x + rx, y + ry, 2.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.strokeStyle = 'rgba(56,189,248,0.42)';
      ctx.lineWidth = 2;
      for (let i = 0; i < size; i += 128) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
      }
    } else if (kind === 'tatami_dojo') {
      // Woven Japanese tatami straw mat + warm cedar wood grain
      ctx.fillStyle = '#e5c98e';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 2) {
        const v = (y % 4 === 0) ? 10 : -8;
        ctx.fillStyle = `rgba(${180 + v},${148 + v},${84 + v},0.35)`;
        ctx.fillRect(0, y, size, 2);
        const hv = 128 + v * 2.5;
        hctx.fillStyle = `rgb(${hv|0},${hv|0},${hv|0})`;
        hctx.fillRect(0, y, size, 2);
      }
      for (let x = 0; x < size; x += 64) {
        ctx.fillStyle = 'rgba(130,90,42,0.22)';
        ctx.fillRect(x, 0, 3, size);
      }
      for (let i = 0; i < 2000; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,244,210,0.22)' : 'rgba(148,108,52,0.20)';
        ctx.fillRect(rnd() * size, rnd() * size, 12, 1.5);
      }
    } else if (kind === 'stone_tile' || kind === 'sky_marble') {
      ctx.fillStyle = kind === 'sky_marble' ? '#e8f1f8' : '#7a8490';
      ctx.fillRect(0, 0, size, size);
      const step = 128;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const shift = (rnd() - 0.5) * 18;
          const b = kind === 'sky_marble' ? 232 : 128;
          ctx.fillStyle = `rgb(${(b+shift)|0},${(b+4+shift)|0},${(b+10+shift)|0})`;
          ctx.fillRect(x + 4, y + 4, step - 8, step - 8);
          hctx.fillStyle = '#b0b0b0';
          hctx.fillRect(x + 4, y + 4, step - 8, step - 8);
          hctx.strokeStyle = '#404040'; hctx.lineWidth = 5;
          hctx.strokeRect(x + 2, y + 2, step - 4, step - 4);
        }
      }
      // Subtle marble veins / stone grain
      for (let i = 0; i < 900; i++) {
        const x = rnd() * size, y = rnd() * size, r = 2 + rnd() * 6;
        ctx.fillStyle = kind === 'sky_marble' ? 'rgba(148,184,218,0.16)' : 'rgba(55,62,72,0.20)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'soil_rock') {
      ctx.fillStyle = '#5c4028';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 700; i++) {
        const x = rnd() * size, y = rnd() * size, rx = 8 + rnd() * 24, ry = 5 + rnd() * 14;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(112,78,48,0.45)' : 'rgba(54,36,22,0.52)';
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rnd() * 3, 0, Math.PI * 2); ctx.fill();
        const hv = 85 + rnd() * 110;
        hctx.fillStyle = `rgb(${hv|0},${hv|0},${hv|0})`;
        hctx.beginPath(); hctx.ellipse(x, y, rx, ry, rnd() * 3, 0, Math.PI * 2); hctx.fill();
      }
    } else {
      // Gravel ballast / railway bed
      ctx.fillStyle = '#3c4049';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 4800; i++) {
        const x = rnd() * size, y = rnd() * size, r = 2 + rnd() * 4;
        const v = 45 + rnd() * 65;
        ctx.fillStyle = `rgb(${v|0},${(v+2)|0},${(v+5)|0})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        const hv = 70 + rnd() * 130;
        hctx.fillStyle = `rgb(${hv|0},${hv|0},${hv|0})`;
        hctx.beginPath(); hctx.arc(x, y, r, 0, Math.PI * 2); hctx.fill();
      }
    }

    // Convert height canvas -> tangent-space normal map (256x256 for speed)
    const ns = 256;
    const hSmall = document.createElement('canvas');
    hSmall.width = hSmall.height = ns;
    hSmall.getContext('2d').drawImage(h, 0, 0, ns, ns);
    const src = hSmall.getContext('2d').getImageData(0, 0, ns, ns).data;
    const nCan = document.createElement('canvas');
    nCan.width = nCan.height = ns;
    const nctx = nCan.getContext('2d');
    const out = nctx.createImageData(ns, ns);
    const smp = (x, y) => src[((y & (ns - 1)) * ns + (x & (ns - 1))) * 4] / 255;
    for (let y = 0; y < ns; y++) {
      for (let x = 0; x < ns; x++) {
        const dx = (smp(x + 1, y) - smp(x - 1, y)) * 2.6;
        const dy = (smp(x, y + 1) - smp(x, y - 1)) * 2.6;
        const len = Math.hypot(dx, dy, 1.0);
        const idx = (y * ns + x) * 4;
        out.data[idx]     = ((-dx / len) * 0.5 + 0.5) * 255;
        out.data[idx + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
        out.data[idx + 2] = ((1.0 / len) * 0.5 + 0.5) * 255;
        out.data[idx + 3] = 255;
      }
    }
    nctx.putImageData(out, 0, 0);
    base = { colorCanvas: c, normalCanvas: nCan };
    _texCache.set(key, base);
  }

  const map = new THREE.CanvasTexture(base.colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 4;

  const normalMap = new THREE.CanvasTexture(base.normalCanvas);
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeatX, repeatY);
  normalMap.anisotropy = 4;

  return { map, normalMap };
}

export function createPBRMaterial(kind, opts = {}) {
  const { map, normalMap } = getPBRTextures(kind, opts.repeatX ?? 8, opts.repeatY ?? 8);
  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(opts.normalScale ?? 0.75, opts.normalScale ?? 0.75),
    color: opts.tint ?? 0xffffff,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.08,
    envMapIntensity: opts.envMapIntensity ?? 0.75,
  });
}

// Seamless 360-degree GLSL Atmospheric Sky Presets (NEVER leaves a flat horizon seam!)
const SKY_PRESETS = {
  sunset_golden: {
    zenith: 0x1e3a6e, mid: 0xe07b42, horizon: 0xffc773, nadir: 0x3a241c,
    sunColor: 0xfff2c2, sunDir: [0.22, 0.22, -0.95], fog: 0xf4a862, fogDensity: 0.0042,
    iblSky: 0xffc988, iblGnd: 0x2b2019, iblInt: 0.58,
  },
  alpine_day: {
    zenith: 0x1656a8, mid: 0x56a8e8, horizon: 0xc9ecff, nadir: 0x385848,
    sunColor: 0xfff9e0, sunDir: [0.38, 0.45, -0.80], fog: 0xbce4fc, fogDensity: 0.0036,
    iblSky: 0x99d6ff, iblGnd: 0x263829, iblInt: 0.55,
  },
  african_savanna: {
    zenith: 0x284e88, mid: 0xeb843c, horizon: 0xffd27a, nadir: 0x6e4724,
    sunColor: 0xfff4c8, sunDir: [0.18, 0.20, -0.96], fog: 0xf3b366, fogDensity: 0.0048,
    iblSky: 0xffcf82, iblGnd: 0x452d18, iblInt: 0.48,
  },
  cyber_night: {
    zenith: 0x070b1e, mid: 0x1e1348, horizon: 0x6a1b6e, nadir: 0x080a18,
    sunColor: 0xff4fa8, sunDir: [0.0, 0.14, -0.99], fog: 0x181338, fogDensity: 0.0052,
    iblSky: 0x38bdf8, iblGnd: 0x160c28, iblInt: 0.62,
  },
  rainy_metro: {
    zenith: 0x091124, mid: 0x182b4d, horizon: 0x2d4e78, nadir: 0x0a101d,
    sunColor: 0x7dd3fc, sunDir: [-0.3, 0.35, -0.88], fog: 0x15223b, fogDensity: 0.0062,
    iblSky: 0x60a5fa, iblGnd: 0x111827, iblInt: 0.65,
  },
  sky_kingdom: {
    zenith: 0x1565c0, mid: 0x4fc3f7, horizon: 0xe1f5fe, nadir: 0x81d4fa,
    sunColor: 0xfff9c4, sunDir: [0.35, 0.42, -0.84], fog: 0xc2ecff, fogDensity: 0.0045,
    iblSky: 0xa5e2ff, iblGnd: 0x406882, iblInt: 0.56,
  },
  cherry_dojo: {
    zenith: 0x3b2667, mid: 0xc95f8d, horizon: 0xffc6a8, nadir: 0x70345c,
    sunColor: 0xfff0d4, sunDir: [0.0, 0.24, -0.97], fog: 0xf4a8a0, fogDensity: 0.0055,
    iblSky: 0xffbfd0, iblGnd: 0x3c2130, iblInt: 0.52,
  },
};

export function applyPokiSky(scene, renderer, presetName = 'alpine_day', overrides = {}) {
  const p = { ...(SKY_PRESETS[presetName] || SKY_PRESETS.alpine_day), ...overrides };

  // Remove any previously added sky dome so presets replace cleanly
  const prev = scene.getObjectByName('__pokiSkyDome');
  if (prev) scene.remove(prev);

  const sunDir = new THREE.Vector3(...p.sunDir).normalize();
  const radius = overrides.radius ?? 360;
  const skyGeo = new THREE.SphereGeometry(radius, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith:  { value: new THREE.Color(p.zenith) },
      uMid:     { value: new THREE.Color(p.mid) },
      uHorizon: { value: new THREE.Color(p.horizon) },
      uNadir:   { value: new THREE.Color(p.nadir) },
      uSunCol:  { value: new THREE.Color(p.sunColor) },
      uSunDir:  { value: sunDir },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith, uMid, uHorizon, uNadir, uSunCol, uSunDir;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        vec3 col;
        if (d.y >= 0.0) {
          float h1 = smoothstep(0.0, 0.24, d.y);
          float h2 = smoothstep(0.18, 0.78, d.y);
          col = mix(uHorizon, uMid, h1);
          col = mix(col, uZenith, h2);
        } else {
          col = mix(uHorizon, uNadir, smoothstep(0.0, -0.35, d.y));
        }
        // Subtle horizon atmospheric scatter band
        float hBand = exp(-abs(d.y) * 14.0) * 0.22;
        col += uHorizon * hBand;
        // Glowing sun disc + soft Mie corona
        float sd = max(dot(d, uSunDir), 0.0);
        col += uSunCol * (pow(sd, 10.0) * 0.35 + pow(sd, 120.0) * 0.95 + smoothstep(0.9965, 0.9992, sd) * 1.4);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  sky.name = '__pokiSkyDome';
  sky.frustumCulled = false;
  scene.add(sky);

  scene.background = new THREE.Color(p.fog);
  if (overrides.fog !== false) {
    scene.fog = new THREE.FogExp2(p.fog, p.fogDensity);
  }

  // Build theme-matched balanced PMREM IBL (replaces any washed-out default environment!)
  if (renderer) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envS = new THREE.Scene();
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(20, 16, 12),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          uniforms: {
            uTop: { value: new THREE.Color(p.iblSky) },
            uBot: { value: new THREE.Color(p.iblGnd) },
          },
          vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
          fragmentShader: `uniform vec3 uTop,uBot; varying vec3 vP; void main(){ float t=smoothstep(-0.2,0.7,vP.y); gl_FragColor=vec4(mix(uBot,uTop,t),1.0); }`
        })
      );
      envS.add(dome);
      const key = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 4),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(p.sunColor).multiplyScalar(2.0), side: THREE.DoubleSide })
      );
      key.position.set(sunDir.x * 12, Math.max(4, sunDir.y * 14), sunDir.z * 12);
      key.lookAt(0, 0, 0);
      envS.add(key);
      const rt = pmrem.fromScene(envS, 0.04);
      scene.environment = rt.texture;
      if ('environmentIntensity' in scene) scene.environmentIntensity = p.iblInt;
      pmrem.dispose();
    } catch (e) {}
  }

  // Layer 3: Subtle opposite-angle cinematic Rim Light for sharp 3D silhouette separation
  if (!scene.getObjectByName('__pokiRimLight')) {
    const rim = new THREE.DirectionalLight(p.iblSky, 0.72);
    rim.name = '__pokiRimLight';
    rim.position.set(-sunDir.x * 45, 22, -sunDir.z * 45);
    scene.add(rim);
  }

  // Subtle filmic screen-edge vignette (zero pointer impact, adds depth & contrast)
  if (typeof document !== 'undefined' && !document.getElementById('__pokiVignette')) {
    const vig = document.createElement('div');
    vig.id = '__pokiVignette';
    vig.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 64%,rgba(4,8,18,0.32) 100%);';
    document.body.appendChild(vig);
  }

  return sky;
}

// Fluffy multi-puff volumetric clouds that drift cleanly in the sky
export function addPokiClouds(scene, count = 18, opts = {}) {
  const group = new THREE.Group();
  group.name = '__pokiClouds';
  const col = opts.color ?? 0xffffff;
  const mat = new THREE.MeshStandardMaterial({
    color: col,
    roughness: 0.92,
    metalness: 0.0,
    emissive: new THREE.Color(opts.emissive ?? 0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
  });
  const geo = new THREE.SphereGeometry(1, 14, 10);
  const rnd = seededRand(opts.seed ?? 42);
  const rMin = opts.radiusMin ?? 65;
  const rMax = opts.radiusMax ?? 185;
  const yMin = opts.yMin ?? 26;
  const yMax = opts.yMax ?? 56;
  const scBase = opts.scale ?? 1.0;

  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + ((rnd() * 3) | 0);
    for (let k = 0; k < puffs; k++) {
      const m = new THREE.Mesh(geo, mat);
      const rx = (k - (puffs - 1) * 0.5) * 3.4;
      const s = (2.6 + rnd() * 2.2) * (1 - Math.abs(rx) * 0.06);
      m.position.set(rx, (rnd() - 0.3) * 1.1, (rnd() - 0.5) * 1.8);
      m.scale.set(s * 1.35, s * 0.62, s * 0.95);
      cg.add(m);
    }
    const ang = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const rad = rMin + rnd() * (rMax - rMin);
    cg.position.set(Math.cos(ang) * rad, yMin + rnd() * (yMax - yMin), Math.sin(ang) * rad);
    cg.scale.setScalar(scBase * (0.85 + rnd() * 0.7));
    group.add(cg);
  }
  scene.add(group);
  return group;
}

// Helper to load a shared Blender 4.0 environment GLB and place multiple clones cleanly
export function placeEnvProp(loader, scene, filename, placements, opts = {}) {
  const url = `../shared/env/${filename}`;
  loader.load(url, (gltf) => {
    const tpl = gltf.scene;
    tpl.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = opts.castShadow ?? false;
        o.receiveShadow = opts.receiveShadow ?? true;
      }
    });
    for (const pl of placements) {
      const c = tpl.clone(true);
      c.position.set(pl.x ?? 0, pl.y ?? 0, pl.z ?? 0);
      if (pl.ry) c.rotation.y = pl.ry;
      if (pl.rx) c.rotation.x = pl.rx;
      if (pl.rz) c.rotation.z = pl.rz;
      if (Array.isArray(pl.s)) c.scale.set(pl.s[0], pl.s[1], pl.s[2]);
      else if (typeof pl.s === 'number') c.scale.setScalar(pl.s);
      scene.add(c);
    }
  });
}
