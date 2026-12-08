import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

export class BirthdayMonument {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.candles = [];
    this.candlesLit = true;
    this.flameUniforms = { uTime: { value: 0 } };
    this.haloRings = [];
    this.textGroup = new THREE.Group();
    this.root.add(this.textGroup);

    this._buildStageFloor();
    this._buildCake();
    this._buildHaloRings();
    this._loadTypography();
  }

  _buildStageFloor() {
    // Reflective dark obsidian mirror disc
    const discGeo = new THREE.CircleGeometry(22, 96);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x070a1c,
      metalness: 0.9,
      roughness: 0.14,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.rotation.x = -Math.PI / 2;
    disc.receiveShadow = true;
    this.root.add(disc);

    // Concentric glowing audio-reactive crimson & gold rings on floor
    this.floorRings = [];
    const ringRadii = [3.0, 5.2, 8.6, 12.6, 17.0];
    ringRadii.forEach((r, idx) => {
      const geo = new THREE.RingGeometry(r, r + 0.055, 96);
      const mat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xffd180 : 0xff2d55,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.015;
      this.root.add(mesh);
      this.floorRings.push(mesh);
    });

    // Raised pedestal
    const pedGeo = new THREE.CylinderGeometry(2.7, 3.0, 0.36, 64);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x1e1036,
      metalness: 0.72,
      roughness: 0.24,
    });
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.y = 0.18;
    this.root.add(ped);

    const rimGeo = new THREE.TorusGeometry(2.72, 0.045, 16, 80);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      emissive: 0xffb347,
      emissiveIntensity: 0.55,
      metalness: 0.9,
      roughness: 0.2,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.36;
    this.root.add(rim);
  }

  _buildCake() {
    this.cakeGroup = new THREE.Group();
    this.cakeGroup.position.y = 0.36;
    this.root.add(this.cakeGroup);

    const tiers = [
      { r: 1.85, h: 0.88, y: 0.44, color: 0x6e0d25, icingColor: 0x11152c, pearls: 28 },
      { r: 1.32, h: 0.78, y: 1.27, color: 0x991133, icingColor: 0xfff5e8, pearls: 22 },
      { r: 0.86, h: 0.68, y: 2.00, color: 0xc81943, icingColor: 0xffd180, pearls: 16 },
    ];

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      emissive: 0xff9f3b,
      emissiveIntensity: 0.35,
      metalness: 0.92,
      roughness: 0.18,
    });

    tiers.forEach((t) => {
      const bodyGeo = new THREE.CylinderGeometry(t.r, t.r * 1.03, t.h, 64);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: t.color,
        roughness: 0.38,
        metalness: 0.12,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = t.y;
      this.cakeGroup.add(body);

      // Top icing cap
      const topY = t.y + t.h / 2;
      const capGeo = new THREE.CylinderGeometry(t.r * 1.02, t.r * 1.02, 0.09, 64);
      const capMat = new THREE.MeshStandardMaterial({
        color: t.icingColor,
        roughness: 0.24,
        metalness: 0.08,
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = topY;
      this.cakeGroup.add(cap);

      // Pearl trim around base of each tier
      const pearlGeo = new THREE.SphereGeometry(0.058, 14, 14);
      const baseY = t.y - t.h / 2 + 0.06;
      for (let i = 0; i < t.pearls; i++) {
        const a = (i / t.pearls) * Math.PI * 2;
        const pearl = new THREE.Mesh(pearlGeo, goldMat);
        pearl.position.set(Math.cos(a) * (t.r + 0.03), baseY, Math.sin(a) * (t.r + 0.03));
        this.cakeGroup.add(pearl);
      }
    });

    // 10 Glowing Birthday Candles (for 10 December!)
    const candleCount = 10;
    const topCakeY = 2.00 + 0.68 / 2 + 0.04;
    const candleGeo = new THREE.CylinderGeometry(0.036, 0.038, 0.44, 16);
    const candleMat = new THREE.MeshStandardMaterial({
      color: 0xfff3d9,
      emissive: 0xffd0a0,
      emissiveIntensity: 0.15,
      roughness: 0.35,
    });
    const flameGeo = new THREE.ConeGeometry(0.055, 0.19, 16, 8);

    for (let i = 0; i < candleCount; i++) {
      const a = (i / candleCount) * Math.PI * 2;
      const rad = 0.58;
      const cx = Math.cos(a) * rad;
      const cz = Math.sin(a) * rad;

      const candle = new THREE.Group();
      candle.position.set(cx, topCakeY, cz);

      const stick = new THREE.Mesh(candleGeo, candleMat);
      stick.position.y = 0.22;
      candle.add(stick);

      const flameMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: this.flameUniforms.uTime,
          uPhase: { value: i * 0.77 },
          uLit: { value: 1.0 },
        },
        vertexShader: `
          uniform float uTime;
          uniform float uPhase;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            float tip = clamp(uv.y, 0.0, 1.0);
            p.x += sin(uTime * 8.5 + uPhase + tip * 4.0) * 0.022 * tip;
            p.z += cos(uTime * 7.2 + uPhase * 1.3 + tip * 3.5) * 0.018 * tip;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uLit;
          varying vec2 vUv;
          void main() {
            float core = smoothstep(0.0, 0.6, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
            vec3 col = mix(vec3(1.0, 0.48, 0.12), vec3(1.0, 0.95, 0.62), core);
            float alpha = (1.0 - vUv.y * 0.6) * uLit;
            gl_FragColor = vec4(col * 1.45, alpha);
          }
        `,
      });

      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.y = 0.54;
      candle.add(flame);

      this.cakeGroup.add(candle);
      this.candles.push({
        group: candle,
        flame,
        flameMat,
        lit: true,
        targetLit: 1,
      });
    }

    // Warm cluster light above the 10 candles
    this.candleLight = new THREE.PointLight(0xffb466, 4.5, 14, 1.5);
    this.candleLight.position.set(0, topCakeY + 0.75, 0);
    this.cakeGroup.add(this.candleLight);
  }

  _buildHaloRings() {
    const configs = [
      { radius: 3.1, tube: 0.025, color: 0xffd180, y: 1.8, tiltX: 0.38, tiltZ: 0.2, speed: 0.35 },
      { radius: 3.6, tube: 0.02, color: 0xff2d55, y: 2.3, tiltX: -0.32, tiltZ: 0.44, speed: -0.28 },
    ];
    configs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 120);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.68,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.position.y = cfg.y;
      ring.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
      this.root.add(ring);
      this.haloRings.push({ mesh: ring, speed: cfg.speed });
    });
  }

  _loadTypography() {
    const loader = new FontLoader();
    Promise.all([
      new Promise((resolve, reject) => loader.load('assets/fonts/gentilis_bold.typeface.json', resolve, undefined, reject)),
      new Promise((resolve, reject) => loader.load('assets/fonts/helvetiker_bold.typeface.json', resolve, undefined, reject)),
    ]).then(([serifFont, sansFont]) => {
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffe099,
        emissive: 0xff9f40,
        emissiveIntensity: 0.42,
        metalness: 0.9,
        roughness: 0.16,
      });

      const roseGoldMat = new THREE.MeshStandardMaterial({
        color: 0xff4d73,
        emissive: 0xe11d48,
        emissiveIntensity: 0.55,
        metalness: 0.82,
        roughness: 0.16,
      });

      const dateMat = new THREE.MeshStandardMaterial({
        color: 0xfff0cc,
        emissive: 0xffb84d,
        emissiveIntensity: 0.55,
        metalness: 0.88,
        roughness: 0.14,
      });

      // "HAPPY BIRTHDAY"
      const hbGeo = new TextGeometry('HAPPY BIRTHDAY', {
        font: sansFont,
        size: 0.48,
        depth: 0.12,
        curveSegments: 10,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.018,
        bevelSegments: 4,
      });
      hbGeo.center();
      const hbMesh = new THREE.Mesh(hbGeo, goldMat);
      hbMesh.position.set(0, 4.95, 0);
      this.textGroup.add(hbMesh);

      // "KAVYA HANDA"
      const nameGeo = new TextGeometry('KAVYA HANDA', {
        font: serifFont,
        size: 0.88,
        depth: 0.2,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.025,
        bevelSegments: 5,
      });
      nameGeo.center();
      const nameMesh = new THREE.Mesh(nameGeo, roseGoldMat);
      nameMesh.position.set(0, 3.95, 0);
      this.textGroup.add(nameMesh);

      // "10 DECEMBER"
      const dateGeo = new TextGeometry('10 DECEMBER', {
        font: sansFont,
        size: 0.34,
        depth: 0.1,
        curveSegments: 10,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.015,
        bevelSegments: 3,
      });
      dateGeo.center();
      const dateMesh = new THREE.Mesh(dateGeo, dateMat);
      dateMesh.position.set(0, 0.62, 2.95);
      dateMesh.rotation.x = -0.22;
      this.textGroup.add(dateMesh);

      this.nameMesh = nameMesh;
      this.hbMesh = hbMesh;
      this.dateMesh = dateMesh;
    }).catch((err) => {
      console.warn('Could not load 3D fonts:', err);
    });
  }

  setCandlesLit(lit, sequential = false, onCandleIgnite = null) {
    this.candlesLit = lit;
    this.candles.forEach((c, idx) => {
      if (sequential && lit) {
        c.targetLit = 0;
        c.flameMat.uniforms.uLit.value = 0;
        setTimeout(() => {
          c.lit = true;
          c.targetLit = 1;
          onCandleIgnite?.(idx);
        }, idx * 240);
      } else {
        c.lit = lit;
        c.targetLit = lit ? 1 : 0;
      }
    });
  }

  getCandleTopWorldPositions() {
    const pts = [];
    for (const c of this.candles) {
      const v = new THREE.Vector3();
      c.flame.getWorldPosition(v);
      pts.push(v);
    }
    return pts;
  }

  update(dt, elapsed, energy) {
    this.flameUniforms.uTime.value = elapsed;

    // Gentle cake & text levitation
    this.cakeGroup.rotation.y = elapsed * 0.14;
    if (this.nameMesh) {
      this.textGroup.position.y = Math.sin(elapsed * 1.1) * 0.09;
      this.hbMesh.position.y = 4.95 + Math.sin(elapsed * 1.3 + 0.8) * 0.06;
    }

    // Candle flame transitions & light flicker
    let litSum = 0;
    for (const c of this.candles) {
      const cur = c.flameMat.uniforms.uLit.value;
      const next = cur + (c.targetLit - cur) * Math.min(1, dt * 8);
      c.flameMat.uniforms.uLit.value = next;
      c.flame.visible = next > 0.02;
      litSum += next;
    }
    const flicker = 0.88 + Math.sin(elapsed * 15) * 0.08 + Math.cos(elapsed * 23) * 0.06;
    this.candleLight.intensity = (litSum / this.candles.length) * 4.8 * flicker;

    // Halo rings spin
    for (const r of this.haloRings) {
      r.mesh.rotation.y += r.speed * dt;
    }

    // Audio-reactive floor rings
    this.floorRings.forEach((ring, i) => {
      const pulse = i % 2 === 0 ? energy.bass : energy.mid;
      ring.material.opacity = 0.2 + pulse * 0.58;
      const s = 1 + pulse * 0.025;
      ring.scale.set(s, s, 1);
    });
  }
}
