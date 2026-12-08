import * as THREE from 'three';

function createShimmerPlaceholderTexture(index, type) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 384);
  grad.addColorStop(0, '#2a1242');
  grad.addColorStop(1, '#581f57');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = '#ffd27d';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`MEMORY ${String(index + 1).padStart(2, '0')}`, 128, 178);
  ctx.fillStyle = '#ffb8db';
  ctx.font = '18px sans-serif';
  ctx.fillText(type === 'video' ? '▶ VIDEO' : '★ PHOTO', 128, 214);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelTexture(index, item) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(18, 9, 32, 0.88)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 80, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 210, 125, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffd27d';
  ctx.font = 'bold 28px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  const tag = item.type === 'video'
    ? `MEMORY ${String(index + 1).padStart(2, '0')}  •  VIDEO (${item.duration}s)`
    : `MEMORY ${String(index + 1).padStart(2, '0')}  •  PHOTO`;
  ctx.fillText(tag, 256, 58);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class MemoryGallery3D {
  constructor(scene, audioEngine) {
    this.scene = scene;
    this.audio = audioEngine;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.items = [];
    this.frames = [];
    this.activeIndex = -1;
    this.hoverIndex = -1;
    this.videoAudioEnabled = true;
    this.texLoader = new THREE.TextureLoader();

    // Shared materials
    this.goldFrameMat = new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      emissive: 0xff9f45,
      emissiveIntensity: 0.28,
      metalness: 0.88,
      roughness: 0.22,
    });
    this.backPlateMat = new THREE.MeshStandardMaterial({
      color: 0x160b29,
      metalness: 0.5,
      roughness: 0.4,
    });
  }

  async loadManifest() {
    try {
      const res = await fetch('api/memories');
      if (res.ok) {
        const payload = await res.json();
        this.items = payload.items || [];
        this._buildFrames();
        return this.items;
      }
    } catch {
      // Fallback to static manifest
    }
    const res = await fetch('media/manifest.json');
    this.items = await res.json();
    this._buildFrames();
    return this.items;
  }

  _buildFrames() {
    const total = this.items.length;
    const turns = 2.15;

    this.items.forEach((item, idx) => {
      const t = idx / total;
      const angle = t * Math.PI * 2 * turns;
      const radius = 8.4 + (idx % 2) * 2.1;
      const baseY = 2.0 + t * 6.4;

      const aspect = item.width / item.height;
      const frameH = aspect >= 1 ? 2.15 : 2.75;
      const frameW = Math.min(3.15, Math.max(1.35, frameH * aspect));

      const holder = new THREE.Group();
      const homePos = new THREE.Vector3(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      holder.position.copy(homePos);

      // Face outward from center stage
      holder.lookAt(homePos.x * 2, baseY, homePos.z * 2);
      const homeQuat = holder.quaternion.clone();

      // Ornate border box
      const borderGeo = new THREE.BoxGeometry(frameW + 0.16, frameH + 0.16, 0.08);
      const borderMesh = new THREE.Mesh(borderGeo, this.goldFrameMat.clone());
      holder.add(borderMesh);

      // Backing plate
      const backGeo = new THREE.PlaneGeometry(frameW + 0.04, frameH + 0.04);
      const backMesh = new THREE.Mesh(backGeo, this.backPlateMat);
      backMesh.position.z = -0.045;
      backMesh.rotation.y = Math.PI;
      holder.add(backMesh);

      // Glowing rim halo
      const rimGeo = new THREE.RingGeometry(
        Math.max(frameW, frameH) * 0.58,
        Math.max(frameW, frameH) * 0.61,
        40
      );
      const rimMat = new THREE.MeshBasicMaterial({
        color: item.type === 'video' ? 0xff2d55 : 0xffd180,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      });
      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      rimMesh.position.z = -0.05;
      holder.add(rimMesh);

      // Media plane
      const placeholderTex = createShimmerPlaceholderTexture(idx, item.type);
      const mediaGeo = new THREE.PlaneGeometry(frameW, frameH);
      const mediaMat = new THREE.MeshBasicMaterial({
        map: placeholderTex,
        toneMapped: false,
      });
      const mediaMesh = new THREE.Mesh(mediaGeo, mediaMat);
      mediaMesh.position.z = 0.046;
      mediaMesh.userData.memoryIndex = idx;
      holder.add(mediaMesh);

      // Label plate beneath frame
      const labelGeo = new THREE.PlaneGeometry(Math.max(1.45, frameW * 0.92), 0.28);
      const labelMat = new THREE.MeshBasicMaterial({
        map: createLabelTexture(idx, item),
        transparent: true,
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.set(0, -(frameH / 2 + 0.26), 0.03);
      holder.add(labelMesh);

      let videoEl = null;
      if (item.type === 'image') {
        this.texLoader.load(item.src, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          mediaMat.map = tex;
          mediaMat.needsUpdate = true;
        });
      } else {
        videoEl = document.createElement('video');
        videoEl.src = item.src;
        videoEl.loop = true;
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.preload = 'auto';
        videoEl.crossOrigin = 'anonymous';
        videoEl.addEventListener('loadeddata', () => {
          const vTex = new THREE.VideoTexture(videoEl);
          vTex.colorSpace = THREE.SRGBColorSpace;
          vTex.minFilter = THREE.LinearFilter;
          vTex.magFilter = THREE.LinearFilter;
          mediaMat.map = vTex;
          mediaMat.needsUpdate = true;
        }, { once: true });
      }

      this.group.add(holder);
      this.frames.push({
        idx,
        item,
        holder,
        borderMesh,
        rimMesh,
        mediaMesh,
        videoEl,
        frameW,
        frameH,
        homePos,
        homeQuat,
        angle,
        baseY,
        radius,
        floatPhase: idx * 0.63,
      });
    });
  }

  startAllVideos() {
    for (const f of this.frames) {
      if (f.videoEl) {
        f.videoEl.muted = true;
        f.videoEl.play().catch(() => {});
      }
    }
  }

  setSpotlight(index) {
    // Mute previous spotlighted video
    if (this.activeIndex >= 0 && this.frames[this.activeIndex]?.videoEl) {
      this.frames[this.activeIndex].videoEl.muted = true;
    }

    this.activeIndex = index;

    if (index < 0 || index >= this.frames.length) {
      this.audio.setVideoDucking(false);
      return null;
    }

    const active = this.frames[index];
    if (active.videoEl) {
      active.videoEl.currentTime = 0;
      active.videoEl.play().catch(() => {});
      const shouldUnmute = this.videoAudioEnabled && active.item.hasAudio;
      if (shouldUnmute) {
        this.audio.connectVideoElement(active.videoEl);
        active.videoEl.muted = false;
        this.audio.setVideoDucking(true);
      } else {
        active.videoEl.muted = true;
        this.audio.setVideoDucking(false);
      }
    } else {
      this.audio.setVideoDucking(false);
    }

    return active;
  }

  setVideoAudioEnabled(enabled) {
    this.videoAudioEnabled = enabled;
    const active = this.frames[this.activeIndex];
    if (active?.videoEl) {
      const shouldUnmute = enabled && active.item.hasAudio;
      if (shouldUnmute) {
        this.audio.connectVideoElement(active.videoEl);
        active.videoEl.muted = false;
        this.audio.setVideoDucking(true);
      } else {
        active.videoEl.muted = true;
        this.audio.setVideoDucking(false);
      }
    } else {
      this.audio.setVideoDucking(false);
    }
  }

  getHitMeshes() {
    return this.frames.map((f) => f.mediaMesh);
  }

  getCameraTargetForFrame(index) {
    const f = this.frames[index];
    if (!f) return null;
    const dir = new THREE.Vector3(f.homePos.x, 0, f.homePos.z).normalize();
    const frameWorldPos = f.homePos.clone();
    const camPos = frameWorldPos.clone().addScaledVector(dir, 5.2);
    camPos.y = f.baseY + 0.3;
    return { camPos, lookAt: frameWorldPos };
  }

  update(dt, elapsed) {
    for (const f of this.frames) {
      const isSpot = f.idx === this.activeIndex;
      const isHover = f.idx === this.hoverIndex;

      const bob = Math.sin(elapsed * 1.15 + f.floatPhase) * 0.16;
      const targetScale = isSpot ? 1.38 : (isHover ? 1.12 : 1.0);
      const s = f.holder.scale.x + (targetScale - f.holder.scale.x) * Math.min(1, dt * 6);
      f.holder.scale.setScalar(s);

      f.holder.position.y = f.baseY + bob;
      f.rimMesh.material.opacity = isSpot ? 0.78 : (isHover ? 0.55 : 0.22);
      f.borderMesh.material.emissiveIntensity = isSpot ? 0.85 : (isHover ? 0.55 : 0.25);
    }
  }

  dispose() {
    for (const f of this.frames) {
      if (f.videoEl) {
        f.videoEl.pause();
        f.videoEl.removeAttribute('src');
        f.videoEl.load();
      }
    }
  }
}
