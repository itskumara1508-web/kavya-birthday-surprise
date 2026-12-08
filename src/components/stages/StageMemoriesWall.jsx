import { useState } from 'react';
import { Heart, Play, Sparkles, X } from 'lucide-react';

export default function StageMemoriesWall({ memories, audio, onOpen3D, onContinue }) {
  const [selected, setSelected] = useState(null);

  const openMemory = (item, idx) => {
    audio?.playKeyBeep?.(720);
    setSelected({ ...item, idx });
    if (item.type === 'video' && item.hasAudio) {
      audio?.setVideoDucking?.(true);
    }
  };

  const closeMemory = () => {
    setSelected(null);
    audio?.setVideoDucking?.(false);
  };

  const tilts = [-3.2, 2.4, -1.8, 3.1, -2.5, 1.9];

  return (
    <div className="paper-stage" style={{ width: 'min(940px, 100%)' }}>
      <h2 className="paper-heading">
        Our Beautiful <span className="font-script" style={{ color: '#c92b3b' }}>Memories</span>
      </h2>
      <p className="paper-sub">
        All {memories.length} photos &amp; videos from your collection — tap any frame to view or play ♥
      </p>

      <div
        className="luxe-scroll"
        style={{
          width: '100%',
          maxHeight: '56vh',
          overflowY: 'auto',
          margin: '20px 0 22px',
          padding: '18px 10px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))',
          gap: 22,
        }}
      >
        {memories.map((item, idx) => {
          const rot = tilts[idx % tilts.length];
          return (
            <button
              key={item.id || idx}
              type="button"
              onClick={() => openMemory(item, idx)}
              className="polaroid-card"
              style={{
                transform: `rotate(${rot}deg)`,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              <span className="washi-tape" style={{ width: 46, height: 14, top: -8 }} />
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '3 / 3.8',
                  overflow: 'hidden',
                  borderRadius: 2,
                  background: '#1c1216',
                }}
              >
                {item.type === 'image' ? (
                  <img
                    src={item.src}
                    alt={`Memory ${idx + 1}`}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <>
                    <video
                      src={`${item.src}#t=0.4`}
                      muted
                      playsInline
                      preload="metadata"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(20, 8, 14, 0.24)',
                      }}
                    >
                      <span
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: 'rgba(217, 56, 72, 0.9)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                          boxShadow: '0 6px 16px rgba(0,0,0,0.28)',
                        }}
                      >
                        <Play size={15} fill="#fff" />
                      </span>
                    </span>
                  </>
                )}
              </div>

              <div
                style={{
                  marginTop: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 11,
                  color: '#6e5258',
                }}
              >
                <span className="font-script" style={{ fontSize: 13 }}>
                  {item.type === 'video' ? `Clip #${idx + 1} (${item.duration}s)` : `Moment #${idx + 1}`}
                </span>
                <Heart size={11} fill="#d93848" color="#d93848" />
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        <button onClick={onOpen3D} className="btn-crimson-pill">
          <Sparkles size={15} />
          <span>Explore in 3D Helix</span>
        </button>
        <button onClick={onContinue} className="btn-blush-pill">
          <span>Continue</span>
          <span>→</span>
        </button>
      </div>

      {/* Lightbox Preview */}
      {selected && (
        <div
          onClick={closeMemory}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            background: 'rgba(28, 14, 18, 0.78)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="polaroid-card"
            style={{ width: 'min(440px, 100%)', padding: '14px 14px 24px', borderRadius: 10 }}
          >
            <button
              onClick={closeMemory}
              aria-label="Close memory"
              style={{
                position: 'absolute',
                top: -12,
                right: -12,
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: 'none',
                background: '#d93848',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 14px rgba(0,0,0,0.25)',
              }}
            >
              <X size={16} />
            </button>

            <div style={{ maxHeight: '68vh', overflow: 'hidden', borderRadius: 4, background: '#110a0d' }}>
              {selected.type === 'image' ? (
                <img
                  src={selected.src}
                  alt={`Memory ${selected.idx + 1}`}
                  style={{ width: '100%', maxHeight: '66vh', objectFit: 'contain', display: 'block' }}
                />
              ) : (
                <video
                  src={selected.src}
                  controls
                  autoPlay
                  playsInline
                  style={{ width: '100%', maxHeight: '66vh', display: 'block' }}
                />
              )}
            </div>
            <div className="font-script" style={{ marginTop: 10, fontSize: 16, color: '#5c4146', textAlign: 'center' }}>
              Memory #{selected.idx + 1} • Kavya Handa
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
