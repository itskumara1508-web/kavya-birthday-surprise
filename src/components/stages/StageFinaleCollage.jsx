import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function StageFinaleCollage({ memories, onEnter3DWorld }) {
  const [slide, setSlide] = useState(0);

  const photos = memories.filter((m) => m.type === 'image');
  const videos = memories.filter((m) => m.type === 'video');
  const slides = [
    { src: 'media/hero/kavya-hero.jpg', type: 'image', caption: 'Star of 10 December • Kavya Handa' },
    ...memories.map((m, i) => ({
      src: m.src,
      type: m.type,
      caption: m.type === 'video' ? `Video Memory #${i + 1}` : `Photo Memory #${i + 1}`,
    })),
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % slides.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[slide] || slides[0];
  const sideA = photos[slide % Math.max(1, photos.length)];
  const sideB = videos[slide % Math.max(1, videos.length)];

  return (
    <div className="paper-stage" style={{ width: 'min(900px, 100%)' }}>
      <h2 className="paper-heading">
        Happy Birthday <span className="font-script" style={{ color: '#c92b3b' }}>Kavya Handa</span>
      </h2>
      <p className="paper-sub">10 December • A Scrapbook of All {memories.length} Moments ✨</p>

      {/* Editorial Scrapbook Collage Frame (like 00:37–00:44 of the video) */}
      <div
        style={{
          position: 'relative',
          width: 'min(740px, 100%)',
          minHeight: 370,
          margin: '22px 0 24px',
          padding: 20,
          borderRadius: 24,
          background: 'linear-gradient(145deg, #fffdf9, #f5e6d8)',
          border: '2px solid rgba(212, 163, 72, 0.45)',
          boxShadow: '0 26px 64px rgba(68, 34, 42, 0.16)',
          display: 'grid',
          gridTemplateColumns: '1fr minmax(220px, 280px) 1fr',
          gap: 16,
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Left Collage Photo */}
        <div className="polaroid-card" style={{ transform: 'rotate(-5deg)' }}>
          <span className="washi-tape" style={{ width: 44, height: 14, top: -7 }} />
          {sideA && (
            <img
              src={sideA.src}
              alt="Collage left"
              style={{ width: '100%', aspectRatio: '3 / 3.8', objectFit: 'cover', display: 'block' }}
            />
          )}
          <div className="font-script" style={{ marginTop: 6, fontSize: 12, color: '#6b4d53' }}>
            Sweet Memories
          </div>
        </div>

        {/* Center Featured Frame (Cycles Photos & Videos) */}
        <div
          className="polaroid-card"
          style={{
            transform: 'rotate(1.5deg)',
            zIndex: 3,
            padding: '12px 12px 26px',
            border: '2px solid rgba(212, 163, 72, 0.55)',
          }}
        >
          <span className="washi-tape" />
          <div style={{ width: '100%', aspectRatio: '3 / 4', overflow: 'hidden', borderRadius: 3, background: '#140c10' }}>
            {current.type === 'image' ? (
              <img
                src={current.src}
                alt={current.caption}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
              />
            ) : (
              <video
                key={current.src}
                src={current.src}
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            )}
          </div>
          <div className="font-script" style={{ marginTop: 8, fontSize: 14, color: '#b82535', fontWeight: 700 }}>
            {current.caption}
          </div>
        </div>

        {/* Right Collage Video */}
        <div className="polaroid-card" style={{ transform: 'rotate(4.5deg)' }}>
          <span className="washi-tape" style={{ width: 44, height: 14, top: -7 }} />
          {sideB && (
            <video
              key={sideB.src}
              src={sideB.src}
              autoPlay
              loop
              muted
              playsInline
              style={{ width: '100%', aspectRatio: '3 / 3.8', objectFit: 'cover', display: 'block' }}
            />
          )}
          <div className="font-script" style={{ marginTop: 6, fontSize: 12, color: '#6b4d53' }}>
            10 Dec Magic
          </div>
        </div>
      </div>

      <button onClick={onEnter3DWorld} className="btn-crimson-pill">
        <Sparkles size={16} />
        <span>Launch Fullscreen 3D Cake, Fireworks &amp; Helix World</span>
      </button>
    </div>
  );
}
