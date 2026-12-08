import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { MultiLayerAudioEngine } from '../three/audioEngine.js';
import { EffectsManager } from '../three/effects.js';
import { BirthdayMonument } from '../three/cakeAndText.js';
import { MemoryGallery3D } from '../three/mediaGallery.js';

const BirthdayCanvas3D = forwardRef(function BirthdayCanvas3D(
  {
    started,
    act,
    autoDirector,
    videoAudioEnabled,
    onActChange,
    onMemoriesLoaded,
    onSpotlightChange,
    onSpotlightProgress,
    onCandlesChange,
    onAudioLayersReady,
  },
  ref
) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    started,
    act,
    autoDirector,
    videoAudioEnabled,
    memoryTourIndex: 0,
    memoryTimer: 0,
    memoryDuration: 5.0,
    actTimer: 0,
    finaleFireworkCooldown: 0,
  });

  stateRef.current.started = started;
  stateRef.current.act = act;
  stateRef.current.autoDirector = autoDirector;
  stateRef.current.videoAudioEnabled = videoAudioEnabled;

  const callbacksRef = useRef({
    onActChange,
    onMemoriesLoaded,
    onSpotlightChange,
    onSpotlightProgress,
    onCandlesChange,
    onAudioLayersReady,
  });
  callbacksRef.current = {
    onActChange,
    onMemoriesLoaded,
    onSpotlightChange,
    onSpotlightProgress,
    onCandlesChange,
    onAudioLayersReady,
  };

  const apiRef = useRef(null);

  useImperativeHandle(ref, () => ({
    startCelebration: () => apiRef.current?.startCelebration(),
    enterAct: (nextAct) => apiRef.current?.enterAct(nextAct),
    focusMemory: (idx) => apiRef.current?.focusMemory(idx),
    toggleCandles: () => apiRef.current?.toggleCandles(),
    launchFireworks: (burstCount) => apiRef.current?.launchFireworks(burstCount),
    setVideoAudio: (enabled) => apiRef.current?.setVideoAudio(enabled),
    setLayerVolume: (id, val) => apiRef.current?.setLayerVolume(id, val),
    toggleLayerMute: (id) => apiRef.current?.toggleLayerMute(id),
    setMasterVolume: (val) => apiRef.current?.setMasterVolume(val),
    toggleMasterMute: () => apiRef.current?.toggleMasterMute(),
    drawVisualizer: (canvas) => apiRef.current?.drawVisualizer(canvas),
    getVideoElement: (idx) => apiRef.current?.getVideoElement(idx),
  }));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050713, 0.0135);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 260);
    camera.position.set(0, 6.2, 17.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.56, 0.54, 0.72);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Lighting (Midnight Stage Cobalt + Crimson Velvet + Champagne Gold)
    scene.add(new THREE.AmbientLight(0xbcc8ff, 0.65));
    const keyLight = new THREE.DirectionalLight(0xffe6c2, 2.2);
    keyLight.position.set(8, 16, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff2d55, 1.75);
    rimLight.position.set(-10, 9, -10);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x4a7cff, 2.0, 36);
    fillLight.position.set(0, 8, 6);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 2.8, 0);

    const audio = new MultiLayerAudioEngine();
    callbacksRef.current.onAudioLayersReady?.(audio.getLayersMeta());

    const effects = new EffectsManager(scene, (kind, intensity) => {
      if (kind === 'launch') audio.playFireworkLaunch();
      if (kind === 'burst') audio.playFireworkBurst(intensity);
    });
    const monument = new BirthdayMonument(scene);
    const gallery = new MemoryGallery3D(scene, audio);

    const desiredCamPos = new THREE.Vector3(0, 6.2, 17.5);
    const desiredTarget = new THREE.Vector3(0, 2.8, 0);
    let userInteracting = false;

    const onControlStart = () => {
      userInteracting = true;
      if (stateRef.current.started && stateRef.current.act !== 'free') {
        enterAct('free', false);
      }
    };
    const onControlEnd = () => {
      userInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(gallery.getHitMeshes(), false);
      gallery.hoverIndex = hits.length > 0 ? hits[0].object.userData.memoryIndex : -1;
      renderer.domElement.style.cursor = gallery.hoverIndex >= 0 ? 'pointer' : 'grab';
    };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6 || !stateRef.current.started) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(gallery.getHitMeshes(), false);
      if (hits.length > 0) {
        focusMemory(hits[0].object.userData.memoryIndex);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    function focusMemory(idx) {
      if (gallery.frames.length === 0) return;
      const wrapped = ((idx % gallery.frames.length) + gallery.frames.length) % gallery.frames.length;
      stateRef.current.memoryTourIndex = wrapped;
      stateRef.current.memoryTimer = 0;

      if (stateRef.current.act !== 'memories') {
        stateRef.current.act = 'memories';
        stateRef.current.actTimer = 0;
        callbacksRef.current.onActChange?.('memories');
      }

      const active = gallery.setSpotlight(wrapped);
      if (!active) return;

      const dur = active.item.type === 'video'
        ? Math.min(11, Math.max(5.5, active.item.duration + 0.6))
        : 4.5;
      stateRef.current.memoryDuration = dur;

      audio.playCameraSwoosh();
      callbacksRef.current.onSpotlightChange?.(wrapped, active.item);
      callbacksRef.current.onSpotlightProgress?.(0);
    }

    function enterAct(nextAct, launchSfx = true) {
      stateRef.current.act = nextAct;
      stateRef.current.actTimer = 0;
      callbacksRef.current.onActChange?.(nextAct);

      if (nextAct !== 'memories') {
        gallery.setSpotlight(-1);
        callbacksRef.current.onSpotlightChange?.(-1, null);
      }

      if (nextAct === 'opening' && launchSfx) {
        monument.setCandlesLit(true, true, (i) => audio.playCandleIgnite(i));
        callbacksRef.current.onCandlesChange?.(true);
      } else if (nextAct === 'cake' && launchSfx) {
        audio.playCameraSwoosh();
      } else if (nextAct === 'memories') {
        focusMemory(stateRef.current.memoryTourIndex);
      } else if (nextAct === 'finale') {
        effects.confettiBurst();
        for (let i = 0; i < 4; i++) {
          setTimeout(() => effects.launchFirework(), i * 300);
        }
      }
    }

    let disposed = false;
    gallery.loadManifest().then((items) => {
      if (disposed) return;
      callbacksRef.current.onMemoriesLoaded?.(items);
    });

    apiRef.current = {
      startCelebration: async () => {
        await audio.start();
        gallery.startAllVideos();
        enterAct('opening', true);
        setTimeout(() => {
          if (!disposed) {
            effects.launchFirework();
            effects.confettiBurst();
          }
        }, 700);
      },
      enterAct: (nextAct) => enterAct(nextAct, true),
      focusMemory,
      toggleCandles: () => {
        if (monument.candlesLit) {
          monument.setCandlesLit(false);
          audio.playCandleBlow();
          monument.getCandleTopWorldPositions().forEach((pos) => effects.spawnSmokeBurst(pos));
          effects.confettiBurst();
          callbacksRef.current.onCandlesChange?.(false);
          return false;
        }
        monument.setCandlesLit(true, true, (i) => audio.playCandleIgnite(i));
        callbacksRef.current.onCandlesChange?.(true);
        return true;
      },
      launchFireworks: (count = 5) => {
        effects.confettiBurst();
        for (let i = 0; i < count; i++) {
          setTimeout(() => {
            if (!disposed) effects.launchFirework();
          }, i * 240);
        }
      },
      setVideoAudio: (enabled) => gallery.setVideoAudioEnabled(enabled),
      setLayerVolume: (id, val) => audio.setLayerVolume(id, val),
      toggleLayerMute: (id) => audio.toggleLayerMute(id),
      setMasterVolume: (val) => audio.setMasterVolume(val),
      toggleMasterMute: () => audio.toggleMasterMute(),
      drawVisualizer: (canvas) => audio.drawVisualizer(canvas),
      getVideoElement: (idx) => gallery.frames[idx]?.videoEl || null,
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const energy = audio.getEnergy();

      effects.update(dt, elapsed, energy);
      monument.update(dt, elapsed, energy);
      gallery.update(dt, elapsed);

      const st = stateRef.current;
      if (st.started) {
        st.actTimer += dt;
        if (st.act === 'opening') {
          const p = Math.min(1, st.actTimer / 7.5);
          const angle = -0.35 + p * 0.55;
          const radius = 19.5 - p * 8.2;
          desiredCamPos.set(Math.sin(angle) * radius, 7.6 - p * 3.8, Math.cos(angle) * radius);
          desiredTarget.set(0, 3.3, 0);
          if (st.autoDirector && st.actTimer > 7.5) enterAct('cake');
        } else if (st.act === 'cake') {
          const a = st.actTimer * 0.35;
          desiredCamPos.set(Math.sin(a) * 8.4, 3.6 + Math.sin(st.actTimer * 0.7) * 0.65, Math.cos(a) * 8.4);
          desiredTarget.set(0, 2.7, 0);
          if (st.autoDirector && st.actTimer > 8.5) {
            st.memoryTourIndex = 0;
            enterAct('memories');
          }
        } else if (st.act === 'memories') {
          const camData = gallery.getCameraTargetForFrame(st.memoryTourIndex);
          if (camData) {
            desiredCamPos.copy(camData.camPos);
            desiredTarget.copy(camData.lookAt);
          }
          st.memoryTimer += dt;
          callbacksRef.current.onSpotlightProgress?.(Math.min(100, (st.memoryTimer / st.memoryDuration) * 100));
          if (st.autoDirector && st.memoryTimer >= st.memoryDuration) {
            if (st.memoryTourIndex + 1 < gallery.frames.length) {
              focusMemory(st.memoryTourIndex + 1);
            } else {
              st.memoryTourIndex = 0;
              enterAct('finale');
            }
          }
        } else if (st.act === 'finale') {
          const a = st.actTimer * 0.28;
          desiredCamPos.set(Math.sin(a) * 16.5, 5.4 + Math.sin(st.actTimer * 0.5) * 1.4, Math.cos(a) * 16.5);
          desiredTarget.set(0, 3.8, 0);
          st.finaleFireworkCooldown -= dt;
          if (st.finaleFireworkCooldown <= 0) {
            effects.launchFirework();
            st.finaleFireworkCooldown = 0.75 + Math.random() * 0.65;
          }
          if (st.autoDirector && st.actTimer > 14) {
            enterAct('cake');
          }
        }

        if (st.act !== 'free' && !userInteracting) {
          const smooth = 1 - Math.exp(-3.2 * dt);
          camera.position.lerp(desiredCamPos, smooth);
          controls.target.lerp(desiredTarget, smooth);
        }
      } else {
        const a = elapsed * 0.14;
        camera.position.set(Math.sin(a) * 16.5, 5.4, Math.cos(a) * 16.5);
        controls.target.set(0, 3.0, 0);
      }

      controls.update();
      composer.render();
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      gallery.dispose();
      audio.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="canvas-stage" />;
});

export default BirthdayCanvas3D;
