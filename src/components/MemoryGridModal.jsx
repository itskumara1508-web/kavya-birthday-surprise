import { useState } from 'react';
import { X, Play, Camera } from 'lucide-react';
import VideoThumbCanvas from './VideoThumbCanvas.jsx';

export default function MemoryGridModal({
  memories,
  activeIndex,
  getVideoElement,
  onSelectMemory,
  onClose,
}) {
  const [filter, setFilter] = useState('all');

  const filtered = memories
    .map((m, idx) => ({ ...m, idx }))
    .filter((m) => (filter === 'all' ? true : m.type === filter));

  const photoCount = memories.filter((m) => m.type === 'image').length;
  const videoCount = memories.filter((m) => m.type === 'video').length;

  return (
    <aside
      className="glass-drawer hud-interactive"
      style={{
        position: 'fixed',
        inset: '78px 24px 144px',
        padding: 22,
        borderRadius: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        zIndex: 36,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 className="font-editorial" style={{ fontSize: 22, color: '#ffd27d', letterSpacing: '0.02em' }}>
            Kavya Handa • Memory Collection
          </h3>
          <p style={{ fontSize: 12, color: 'rgba(255,235,246,0.65)' }}>
            Select any photo or video to glide the 3D spotlight directly to it
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => setFilter('all')} className={`pill-btn ${filter === 'all' ? 'active-gold' : ''}`}>
            All ({memories.length})
          </button>
          <button onClick={() => setFilter('image')} className={`pill-btn ${filter === 'image' ? 'active-gold' : ''}`}>
            Photos ({photoCount})
          </button>
          <button onClick={() => setFilter('video')} className={`pill-btn ${filter === 'video' ? 'active-gold' : ''}`}>
            Videos ({videoCount})
          </button>
          <button
            onClick={onClose}
            className="pill-btn"
            style={{ width: 32, height: 32, padding: 0, justifyContent: 'center' }}
            aria-label="Close memory gallery"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div
        className="luxe-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
          gap: 12,
          paddingRight: 4,
        }}
      >
        {filtered.map((item) => {
          const isActive = item.idx === activeIndex;
          return (
            <button
              key={item.id || item.idx}
              onClick={() => {
                onSelectMemory(item.idx);
                onClose();
              }}
              style={{
                position: 'relative',
                aspectRatio: '3 / 4',
                borderRadius: 15,
                overflow: 'hidden',
                border: isActive ? '2px solid #ffd27d' : '1px solid rgba(255,255,255,0.16)',
                boxShadow: isActive ? '0 0 22px rgba(255,210,125,0.45)' : 'none',
                background: '#140b24',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {item.type === 'image' ? (
                <img
                  src={item.src}
                  alt={`Memory ${item.idx + 1}`}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <VideoThumbCanvas videoEl={getVideoElement(item.idx)} width={200} height={260} />
              )}

              <span
                style={{
                  position: 'absolute',
                  left: 8,
                  bottom: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 9px',
                  borderRadius: 999,
                  fontSize: 10.5,
                  fontWeight: 700,
                  background: 'rgba(10, 5, 20, 0.82)',
                  color: '#ffd27d',
                  border: '1px solid rgba(255, 210, 125, 0.35)',
                }}
              >
                {item.type === 'video' ? <Play size={10} /> : <Camera size={10} />}
                <span>
                  #{item.idx + 1} {item.type === 'video' ? `${item.duration}s` : 'PHOTO'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
