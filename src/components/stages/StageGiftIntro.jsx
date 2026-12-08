import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function StageGiftIntro({ onBegin }) {
  const boxMountRef = useRef(null);

  useEffect(() => {
    const container = boxMountRef.current;
    if (!container) return;

    const w = 260;
    const h = 240;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50);
    camera.position.set(0, 1.85, 4.7);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfff4ea, 1.3));
    const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff7e93, 1.1);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const gift = new THREE.Group();
    scene.add(gift);

    const redMat = new THREE.MeshStandardMaterial({ color: 0xd9253b, roughness: 0.35, metalness: 0.12 });
    const lidMat = new THREE.MeshStandardMaterial({ color: 0xe62d45, roughness: 0.32, metalness: 0.14 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5be58, roughness: 0.22, metalness: 0.78 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 1.5), redMat);
    base.position.y = 0.05;
    gift.add(base);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.28, 1.62), lidMat);
    lid.position.y = 0.72;
    gift.add(lid);

    // Gold ribbons wrapping box & lid
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.24, 1.54), goldMat);
    ribA.position.y = 0.06;
    gift.add(ribA);
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(1.54, 1.24, 0.24), goldMat);
    ribB.position.y = 0.06;
    gift.add(ribB);
    const lidRibA = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 1.65), goldMat);
    lidRibA.position.y = 0.72;
    gift.add(lidRibA);
    const lidRibB = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.3, 0.25), goldMat);
    lidRibB.position.y = 0.72;
    gift.add(lidRibB);

    // Sculpted bow loops
    const bowLoopGeo = new THREE.TorusGeometry(0.26, 0.075, 14, 32);
    [-1, 1].forEach((dir) => {
      const loop = new THREE.Mesh(bowLoopGeo, goldMat);
      loop.position.set(dir * 0.24, 1.02, 0);
      loop.rotation.z = dir * -0.45;
      loop.rotation.y = dir * 0.25;
      gift.add(loop);
    });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), goldMat);
    knot.position.y = 0.94;
    gift.add(knot);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.elapsedTime;
      gift.rotation.y = Math.sin(t * 0.85) * 0.55 + t * 0.32;
      gift.position.y = Math.sin(t * 2.1) * 0.09;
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

  return (
    <div className="paper-stage">
      <h1 className="paper-heading">
        Something
        <br />
        Special
        <br />
        <span style={{ fontSize: '0.68em', fontWeight: 400 }}>for You</span>
      </h1>
      <p className="paper-sub">A little surprise awaits ✨</p>

      <div style={{ position: 'relative', margin: '12px 0 18px' }}>
        <div ref={boxMountRef} style={{ width: 260, height: 240 }} />
        <div
          style={{
            position: 'absolute',
            right: 26,
            bottom: 42,
            transform: 'rotate(-10deg)',
            background: '#fffaf0',
            border: '1px solid rgba(217,56,72,0.35)',
            borderRadius: 6,
            padding: '5px 10px',
            fontSize: 10.5,
            fontWeight: 700,
            color: '#b82535',
            boxShadow: '0 6px 14px rgba(0,0,0,0.12)',
          }}
        >
          For Kavya ♥
        </div>
      </div>

      <button onClick={onBegin} className="btn-crimson-pill">
        <span>Let&apos;s Begin</span>
        <span>→</span>
      </button>
    </div>
  );
}
