import { useState } from 'react';
import { Camera } from 'lucide-react';

export default function StagePolaroidCamera({ audio, onContinue }) {
  const [snapped, setSnapped] = useState(false);
  const [flash, setFlash] = useState(false);

  const handleSnap = () => {
    if (snapped) return;
    audio?.playShutter?.();
    setFlash(true);
    setTimeout(() => setFlash(false), 220);
    setSnapped(true);
  };

  return (
    <div className="paper-stage">
      {flash && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#fff',
            opacity: 0.78,
            zIndex: 60,
            pointerEvents: 'none',
          }}
        />
      )}

      <h2 className="paper-heading">
        Capture a Moment
        <br />
        <span className="font-script" style={{ color: '#c92b3b', fontSize: '1.08em' }}>
          Just for You
        </span>
      </h2>
      <p className="paper-sub">
        {snapped ? 'Developing your birthday memory...' : 'Tap the retro camera to snap a photo ✨'}
      </p>

      {/* Retro Polaroid Camera */}
      <div style={{ position: 'relative', margin: '24px 0 26px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <button
          onClick={handleSnap}
          aria-label="Snap Polaroid Photo"
          style={{
            position: 'relative',
            zIndex: 4,
            width: 224,
            height: 146,
            borderRadius: 22,
            border: '2px solid #8a644b',
            background: 'linear-gradient(180deg, #b88b68 0%, #9b6f4e 36%, #efe5d8 36%, #e4d6c4 100%)',
            boxShadow: '0 20px 44px rgba(58, 35, 40, 0.22)',
            cursor: snapped ? 'default' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.18s ease',
          }}
        >
          {/* Viewfinder & Flash */}
          <span
            style={{
              position: 'absolute',
              top: 14,
              left: 18,
              width: 34,
              height: 22,
              borderRadius: 6,
              background: '#fff9ee',
              border: '2px solid #6b4b35',
            }}
          />
          <span
            style={{
              position: 'absolute',
              top: 14,
              right: 20,
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: '#d93848',
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
            }}
          />
          {/* Lens */}
          <div
            style={{
              marginTop: 18,
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #485468, #141722 72%)',
              border: '6px solid #d7c9b8',
              boxShadow: '0 6px 16px rgba(0,0,0,0.32)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Camera size={22} color="#f5d5a7" />
          </div>
        </button>

        {/* Ejected Polaroid Photo */}
        <div
          className="polaroid-card"
          style={{
            width: 150,
            marginTop: snapped ? -14 : -118,
            opacity: snapped ? 1 : 0,
            transform: snapped ? 'translateY(0) scale(1)' : 'translateY(-20px) scale(0.88)',
            transition: 'all 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
            zIndex: 2,
          }}
        >
          <div style={{ width: '100%', aspectRatio: '1 / 1.12', overflow: 'hidden', borderRadius: 2 }}>
            <img
              src="media/hero/kavya-hero.jpg"
              alt="Kavya Instant Polaroid"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
            />
          </div>
          <div className="font-script" style={{ marginTop: 6, fontSize: 12.5, color: '#5c4146' }}>
            10 Dec • Kavya ✨
          </div>
        </div>
      </div>

      {snapped ? (
        <button onClick={onContinue} className="btn-blush-pill">
          <span>Continue</span>
          <span>→</span>
        </button>
      ) : (
        <button onClick={handleSnap} className="btn-crimson-pill">
          <span>📸 Snap Memory</span>
        </button>
      )}
    </div>
  );
}
