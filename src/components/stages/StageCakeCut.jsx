import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function StageCakeCut({ audio, onContinue }) {
  const cakeMountRef = useRef(null);
  const cakeCtrlRef = useRef(null);
  const [candlesLit, setCandlesLit] = useState(true);
  const [cutProgress, setCutProgress] = useState(0);
  const [sliced, setSliced] = useState(false);

  useEffect(() => {
    const container = cakeMountRef.current;
    if (!container) return;

    const w = 360;
    const h = 290;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);
    camera.position.set(0, 2.7, 5.2);
    camera.lookAt(0, 0.75, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfff5ec, 1.35));
    const dir = new THREE.DirectionalLight(0xfff0d4, 1.9);
    dir.position.set(4, 6, 5);
    scene.add(dir);

    const cake = new THREE.Group();
    scene.add(cake);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8b959, metalness: 0.7, roughness: 0.25 });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.65, 0.08, 48), goldMat);
    plate.position.y = 0.04;
    cake.add(plate);

    const spongeMat = new THREE.MeshStandardMaterial({ color: 0xf7c5cb, roughness: 0.48 });
    const icingMat = new THREE.MeshStandardMaterial({ color: 0xec5b70, roughness: 0.34 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff8f2, roughness: 0.32 });

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.4, 0.85, 48), spongeMat);
    tier1.position.y = 0.5;
    cake.add(tier1);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(1.39, 1.39, 0.16, 48), icingMat);
    topCap.position.y = 0.96;
    cake.add(topCap);

    // Pearls around base & top
    const pearlGeo = new THREE.SphereGeometry(0.065, 12, 12);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const p1 = new THREE.Mesh(pearlGeo, creamMat);
      p1.position.set(Math.cos(a) * 1.42, 0.14, Math.sin(a) * 1.42);
      cake.add(p1);
      const p2 = new THREE.Mesh(pearlGeo, icingMat);
      p2.position.set(Math.cos(a) * 1.24, 1.07, Math.sin(a) * 1.24);
      cake.add(p2);
    }

    // 10 Candles for 10 December
    const flames = [];
    const candleGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.44, 14);
    const candleMat = new THREE.MeshStandardMaterial({ color: 0xff6b81, roughness: 0.35 });
    const flameGeo = new THREE.ConeGeometry(0.06, 0.2, 14);

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const rad = 0.72;
      const stick = new THREE.Mesh(candleGeo, candleMat);
      stick.position.set(Math.cos(a) * rad, 1.24, Math.sin(a) * rad);
      cake.add(stick);

      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc857 });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(Math.cos(a) * rad, 1.56, Math.sin(a) * rad);
      cake.add(flame);
      flames.push(flame);
    }

    const candleGlow = new THREE.PointLight(0xffb454, 2.2, 6);
    candleGlow.position.set(0, 1.8, 0);
    cake.add(candleGlow);

    cakeCtrlRef.current = {
      setLit: (lit) => {
        flames.forEach((f) => {
          f.visible = lit;
        });
        candleGlow.intensity = lit ? 2.2 : 0;
      },
      setSplit: (isSplit) => {
        if (isSplit) {
          cake.scale.set(1.05, 1.02, 1.05);
        }
      },
    };

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.elapsedTime;
      cake.rotation.y = Math.sin(t * 0.45) * 0.32;
      flames.forEach((f, idx) => {
        if (f.visible) {
          const s = 0.92 + Math.sin(t * 14 + idx) * 0.14;
          f.scale.set(1, s, 1);
        }
      });
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleBlowCandles = () => {
    if (!candlesLit) return;
    setCandlesLit(false);
    cakeCtrlRef.current?.setLit(false);
    audio?.playCandleBlow?.();
  };

  const handleCutSlider = (e) => {
    const val = Number(e.target.value);
    setCutProgress(val);
    if (val >= 92 && !sliced) {
      setSliced(true);
      cakeCtrlRef.current?.setSplit(true);
      audio?.playCelebrateChime?.();
    }
  };

  return (
    <div className="paper-stage">
      <h2 className="paper-heading">
        It&apos;s Your <span className="font-script" style={{ color: '#c92b3b' }}>Surprise!</span>
      </h2>
      <p className="paper-sub">
        {candlesLit
          ? 'Blow the 10 candles, make a wish, and see what’s inside'
          : sliced
            ? 'Cake sliced! Your birthday celebration continues ✨'
            : 'Wish granted! Now drag the knife along the line to cut the cake'}
      </p>

      <div style={{ position: 'relative', margin: '10px 0 8px' }}>
        <div ref={cakeMountRef} style={{ width: 360, height: 290 }} />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '56%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(255, 250, 244, 0.92)',
            border: '1px solid rgba(217,56,72,0.35)',
            borderRadius: '50%',
            width: 72,
            height: 72,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
            pointerEvents: 'none',
          }}
        >
          <span className="font-script" style={{ fontSize: 13, color: '#b82535', fontWeight: 700, lineHeight: 1.05 }}>
            Kavya
          </span>
          <span style={{ fontSize: 9.5, color: '#7a5c62', fontWeight: 700 }}>10 DEC</span>
        </div>
      </div>

      {candlesLit ? (
        <button onClick={handleBlowCandles} className="btn-crimson-pill">
          <span>🕯️ Blow Candles &amp; Make a Wish</span>
        </button>
      ) : !sliced ? (
        <div style={{ width: 'min(320px, 90%)', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
            <span style={{ fontSize: 20 }}>🔪</span>
            <input
              type="range"
              min="0"
              max="100"
              value={cutProgress}
              onChange={handleCutSlider}
              aria-label="Drag knife to cut the cake"
              style={{
                flex: 1,
                accentColor: '#d93848',
                height: 6,
                cursor: 'grab',
              }}
            />
          </div>
          <span style={{ fontSize: 12, color: '#7a686d' }}>
            Slide the knife all the way right ({cutProgress}%)
          </span>
        </div>
      ) : (
        <button onClick={onContinue} className="btn-blush-pill">
          <span>Continue</span>
          <span>→</span>
        </button>
      )}
    </div>
  );
}
