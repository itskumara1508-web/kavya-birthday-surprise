import * as THREE from 'three';

function createSoftCircleTexture(innerColor, outerColor, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, outerColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class EffectsManager {
  constructor(scene, onFireworkEvent = null) {
    this.scene = scene;
    this.onFireworkEvent = onFireworkEvent;
    this.glowTex = createSoftCircleTexture('rgba(255,255,255,1)', 'rgba(255,190,220,0.45)', 128);
    this.sparkTex = createSoftCircleTexture('rgba(255,255,255,1)', 'rgba(255,220,130,0.65)', 64);

    this.fireworks = [];
    this.smokePuffs = [];
    this.confettiEnabled = true;

    this._buildSkyDome();
    this._buildStarfield();
    this._buildBokehOrbs();
    this._buildConfettiAndPetals();
    this._buildSmokePool();
  }

  _buildSkyDome() {
    const geo = new THREE.SphereGeometry(140, 48, 32);
    this.skyUniforms = {
      uTime: { value: 0 },
      uEnergy: { value: 0.2 },
    };
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uEnergy;
        varying vec3 vWorldPos;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.03;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

          vec3 bottomCol = vec3(0.018, 0.024, 0.075);
          vec3 midCol    = vec3(0.045, 0.065, 0.195);
          vec3 topCol    = vec3(0.012, 0.016, 0.058);
          vec3 col = mix(bottomCol, midCol, smoothstep(0.18, 0.55, h));
          col = mix(col, topCol, smoothstep(0.55, 0.96, h));

          float angle = atan(dir.z, dir.x);
          vec2 uv1 = vec2(angle * 1.4 + uTime * 0.045, dir.y * 3.2 - uTime * 0.03);
          vec2 uv2 = vec2(angle * 2.1 - uTime * 0.03, dir.y * 4.5 + uTime * 0.025);

          float ribbon1 = smoothstep(0.46, 0.85, fbm(uv1));
          float ribbon2 = smoothstep(0.48, 0.88, fbm(uv2 + 4.2));
          float bandMask = smoothstep(0.0, 0.25, dir.y) * (1.0 - smoothstep(0.55, 0.95, dir.y));

          vec3 crimsonAura = vec3(0.98, 0.16, 0.34);
          vec3 goldAura = vec3(1.0, 0.76, 0.38);
          vec3 cobaltAura = vec3(0.24, 0.48, 1.0);

          float boost = 0.78 + uEnergy * 0.85;
          col += crimsonAura * ribbon1 * bandMask * 0.34 * boost;
          col += mix(goldAura, cobaltAura, 0.5 + 0.5 * sin(uTime * 0.3 + angle)) * ribbon2 * bandMask * 0.26 * boost;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const dome = new THREE.Mesh(geo, mat);
    this.scene.add(dome);
  }

  _buildStarfield() {
    const count = 2400;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#fff5e6'),
      new THREE.Color('#ffd0ec'),
      new THREE.Color('#ffe09c'),
      new THREE.Color('#b6d8ff'),
    ];

    for (let i = 0; i < count; i++) {
      const r = 36 + Math.random() * 78;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * 0.85 - 4;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.45,
      map: this.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  _buildBokehOrbs() {
    const count = 180;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.bokehSeeds = [];
    const palette = [
      new THREE.Color('#ff2d55'),
      new THREE.Color('#ffd180'),
      new THREE.Color('#5b8cff'),
      new THREE.Color('#ff6e8e'),
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 5 + Math.random() * 24;
      const y = -0.5 + Math.random() * 14;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      this.bokehSeeds.push({ angle, radius, y, speed: 0.15 + Math.random() * 0.35, phase: Math.random() * 6.28 });

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.bokehMat = new THREE.PointsMaterial({
      size: 0.65,
      map: this.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.bokeh = new THREE.Points(geo, this.bokehMat);
    this.scene.add(this.bokeh);
  }

  _buildConfettiAndPetals() {
    const count = 480;
    const geo = new THREE.PlaneGeometry(0.14, 0.24);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });
    this.confettiMesh = new THREE.InstancedMesh(geo, mat, count);
    this.confettiData = [];
    const palette = [
      new THREE.Color('#ffd180'),
      new THREE.Color('#ff2d55'),
      new THREE.Color('#fff5e6'),
      new THREE.Color('#4a7cff'),
      new THREE.Color('#ff5e7e'),
    ];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const d = {
        x: (Math.random() - 0.5) * 32,
        y: Math.random() * 20 + 1,
        z: (Math.random() - 0.5) * 32,
        vy: -(0.7 + Math.random() * 1.1),
        vx: (Math.random() - 0.5) * 0.4,
        vz: (Math.random() - 0.5) * 0.4,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vrx: (Math.random() - 0.5) * 3.2,
        vry: (Math.random() - 0.5) * 3.2,
        scale: 0.7 + Math.random() * 0.9,
      };
      this.confettiData.push(d);
      dummy.position.set(d.x, d.y, d.z);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      this.confettiMesh.setMatrixAt(i, dummy.matrix);
      this.confettiMesh.setColorAt(i, palette[i % palette.length]);
    }
    this.confettiMesh.instanceMatrix.needsUpdate = true;
    this.confettiMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.confettiMesh);
    this._confettiDummy = dummy;
  }

  _buildSmokePool() {
    this.smokeGroup = new THREE.Group();
    this.scene.add(this.smokeGroup);
  }

  spawnSmokeBurst(origin) {
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xe8dcf5,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      sprite.scale.setScalar(0.18 + Math.random() * 0.14);
      this.smokeGroup.add(sprite);
      this.smokePuffs.push({
        sprite,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.55 + Math.random() * 0.5,
        vz: (Math.random() - 0.5) * 0.25,
        age: 0,
        life: 1.5 + Math.random() * 0.7,
      });
    }
  }

  confettiBurst(center = new THREE.Vector3(0, 4.2, 0)) {
    for (let i = 0; i < Math.min(180, this.confettiData.length); i++) {
      const d = this.confettiData[Math.floor(Math.random() * this.confettiData.length)];
      d.x = center.x + (Math.random() - 0.5) * 2.4;
      d.y = center.y + Math.random() * 1.4;
      d.z = center.z + (Math.random() - 0.5) * 2.4;
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 4.2;
      d.vx = Math.cos(angle) * speed;
      d.vy = 2.6 + Math.random() * 4.5;
      d.vz = Math.sin(angle) * speed;
    }
  }

  launchFirework(customPos = null) {
    const styles = ['sphere', 'ring', 'heart', 'willow'];
    const style = styles[Math.floor(Math.random() * styles.length)];
    const palettes = [
      ['#ff2d55', '#ffd180', '#ffffff'],
      ['#ff3b6b', '#4d7cff', '#ffe6b3'],
      ['#ffd180', '#ff5478', '#a6c1ff'],
      ['#ffbe55', '#e11d48', '#fff4d9'],
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];

    const startX = customPos ? customPos.x : (Math.random() - 0.5) * 26;
    const startZ = customPos ? customPos.z : -12 - Math.random() * 16;
    const targetY = customPos ? customPos.y : 8.5 + Math.random() * 7.5;

    const rocketGeo = new THREE.BufferGeometry();
    rocketGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3));
    const rocketMat = new THREE.PointsMaterial({
      size: 0.65,
      map: this.sparkTex,
      color: new THREE.Color(pal[0]),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rocket = new THREE.Points(rocketGeo, rocketMat);
    rocket.position.set(startX, 0.3, startZ);
    this.scene.add(rocket);

    this.fireworks.push({
      phase: 'rise',
      rocket,
      x: startX,
      y: 0.3,
      z: startZ,
      vy: 12 + Math.random() * 4,
      targetY,
      style,
      palette: pal,
      particles: null,
    });

    this.onFireworkEvent?.('launch', 0.8);
  }

  _detonateFirework(fw) {
    this.scene.remove(fw.rocket);
    fw.rocket.geometry.dispose();
    fw.rocket.material.dispose();

    const count = fw.style === 'willow' ? 220 : 180;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const palCols = fw.palette.map((hex) => new THREE.Color(hex));

    for (let i = 0; i < count; i++) {
      positions[i * 3] = fw.x;
      positions[i * 3 + 1] = fw.y;
      positions[i * 3 + 2] = fw.z;

      let vx = 0, vy = 0, vz = 0;
      if (fw.style === 'ring') {
        const a = (i / count) * Math.PI * 2;
        const spd = 6.2 + (Math.random() - 0.5) * 1.1;
        vx = Math.cos(a) * spd;
        vy = (Math.random() - 0.5) * 1.4;
        vz = Math.sin(a) * spd;
      } else if (fw.style === 'heart') {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const s = 0.42 + Math.random() * 0.06;
        vx = hx * s;
        vy = hy * s;
        vz = (Math.random() - 0.5) * 1.2;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = (fw.style === 'willow' ? 5.2 : 6.8) * (0.45 + Math.random() * 0.65);
        vx = Math.sin(phi) * Math.cos(theta) * spd;
        vy = Math.cos(phi) * spd;
        vz = Math.sin(phi) * Math.sin(theta) * spd;
      }

      velocities[i * 3] = vx;
      velocities[i * 3 + 1] = vy;
      velocities[i * 3 + 2] = vz;

      const c = palCols[i % palCols.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: fw.style === 'willow' ? 0.42 : 0.52,
      map: this.sparkTex,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    fw.phase = 'burst';
    fw.points = points;
    fw.velocities = velocities;
    fw.age = 0;
    fw.life = fw.style === 'willow' ? 2.5 : 1.9;
    fw.drag = fw.style === 'willow' ? 0.965 : 0.975;

    this.onFireworkEvent?.('burst', 0.7 + Math.random() * 0.4);
  }

  update(dt, elapsed, energy) {
    this.skyUniforms.uTime.value = elapsed;
    this.skyUniforms.uEnergy.value = energy.overall;

    // Gentle star rotation & twinkle
    this.stars.rotation.y = elapsed * 0.012;
    this.stars.material.size = 0.42 + energy.high * 0.25;

    // Bokeh float + pulse
    const bPos = this.bokeh.geometry.attributes.position.array;
    for (let i = 0; i < this.bokehSeeds.length; i++) {
      const s = this.bokehSeeds[i];
      const a = s.angle + elapsed * s.speed * 0.14;
      bPos[i * 3] = Math.cos(a) * s.radius;
      bPos[i * 3 + 1] = s.y + Math.sin(elapsed * s.speed + s.phase) * 0.85;
      bPos[i * 3 + 2] = Math.sin(a) * s.radius;
    }
    this.bokeh.geometry.attributes.position.needsUpdate = true;
    this.bokehMat.size = 0.58 + energy.bass * 0.55;
    this.bokehMat.opacity = 0.48 + energy.overall * 0.42;

    // Confetti physics
    const d = this._confettiDummy;
    for (let i = 0; i < this.confettiData.length; i++) {
      const p = this.confettiData[i];
      p.vx += Math.sin(elapsed * 1.4 + i) * 0.25 * dt;
      p.vy = Math.max(-1.65, p.vy - 2.4 * dt);
      p.vx *= 0.992;
      p.vz *= 0.992;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;

      if (p.y < -0.5) {
        p.y = 18 + Math.random() * 5;
        p.x = (Math.random() - 0.5) * 30;
        p.z = (Math.random() - 0.5) * 30;
        p.vy = -(0.65 + Math.random() * 0.9);
      }

      d.position.set(p.x, p.y, p.z);
      d.rotation.set(p.rx, p.ry, p.rz);
      d.scale.setScalar(p.scale);
      d.updateMatrix();
      this.confettiMesh.setMatrixAt(i, d.matrix);
    }
    this.confettiMesh.instanceMatrix.needsUpdate = true;

    // Smoke puffs
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const sm = this.smokePuffs[i];
      sm.age += dt;
      const t = sm.age / sm.life;
      if (t >= 1) {
        this.smokeGroup.remove(sm.sprite);
        sm.sprite.material.dispose();
        this.smokePuffs.splice(i, 1);
        continue;
      }
      sm.sprite.position.x += sm.vx * dt;
      sm.sprite.position.y += sm.vy * dt;
      sm.sprite.position.z += sm.vz * dt;
      sm.sprite.scale.addScalar(dt * 0.35);
      sm.sprite.material.opacity = 0.42 * (1 - t);
    }

    // Fireworks update
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      if (fw.phase === 'rise') {
        fw.y += fw.vy * dt;
        fw.vy *= 0.985;
        fw.rocket.position.set(fw.x, fw.y, fw.z);
        if (fw.y >= fw.targetY || fw.vy < 2.2) {
          this._detonateFirework(fw);
        }
      } else {
        fw.age += dt;
        const t = fw.age / fw.life;
        if (t >= 1) {
          this.scene.remove(fw.points);
          fw.points.geometry.dispose();
          fw.points.material.dispose();
          this.fireworks.splice(i, 1);
          continue;
        }
        const pos = fw.points.geometry.attributes.position.array;
        const vel = fw.velocities;
        const count = pos.length / 3;
        const dragPow = Math.pow(fw.drag, dt * 60);
        for (let j = 0; j < count; j++) {
          vel[j * 3] *= dragPow;
          vel[j * 3 + 1] = vel[j * 3 + 1] * dragPow - 2.9 * dt;
          vel[j * 3 + 2] *= dragPow;
          pos[j * 3] += vel[j * 3] * dt;
          pos[j * 3 + 1] += vel[j * 3 + 1] * dt;
          pos[j * 3 + 2] += vel[j * 3 + 2] * dt;
        }
        fw.points.geometry.attributes.position.needsUpdate = true;
        fw.points.material.opacity = Math.max(0, 1 - Math.pow(t, 1.5));
      }
    }
  }
}
