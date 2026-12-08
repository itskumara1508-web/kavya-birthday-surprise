import { useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  LayoutGrid,
  Music,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import VideoThumbCanvas from './VideoThumbCanvas.jsx';

export default function BottomDock({
  memories,
  activeIndex,
  candlesLit,
  videoAudioEnabled,
  masterMuted,
  mixerOpen,
  galleryOpen,
  getVideoElement,
  onPrev,
  onNext,
  onSelectMemory,
  onToggleCandles,
  onFireworks,
  onToggleVideoAudio,
  onToggleMixer,
  onToggleGallery,
  onToggleMasterMute,
}) {
  const thumbRefs = useRef([]);

  useEffect(() => {
    if (activeIndex >= 0 && thumbRefs.current[activeIndex]) {
      thumbRefs.current[activeIndex].scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeIndex]);

  return (
    <footer
      className="hud-interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        alignItems: 'center',
      }}
    >
      <div
        className="glass-panel"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 8,
          padding: '8px 12px',
          borderRadius: 20,
        }}
      >
        <button onClick={onPrev} className="pill-btn" title="Previous Memory (Left Arrow)">
          <ChevronLeft size={14} />
          <span>Prev</span>
        </button>

        <button onClick={onToggleCandles} className="pill-btn active-rose">
          <Flame size={14} />
          <span>{candlesLit ? 'Make a Wish' : 'Relight Candles'}</span>
        </button>

        <button onClick={onFireworks} className="pill-btn soft-gold" title="Launch 3D Fireworks (Space)">
          <Sparkles size={14} />
          <span>Fireworks</span>
        </button>

        <button
          onClick={onToggleVideoAudio}
          className={`pill-btn ${videoAudioEnabled ? 'active-rose' : ''}`}
          title="Play spotlight video audio with automatic music ducking"
        >
          {videoAudioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          <span>Video Sound: {videoAudioEnabled ? 'ON' : 'OFF'}</span>
        </button>

        <button onClick={onToggleMixer} className={`pill-btn ${mixerOpen ? 'soft-gold' : ''}`}>
          <SlidersHorizontal size={14} />
          <span>5-Layer Sound</span>
        </button>

        <button onClick={onToggleGallery} className={`pill-btn ${galleryOpen ? 'soft-gold' : ''}`}>
          <LayoutGrid size={14} />
          <span>All {memories.length}</span>
        </button>

        <button onClick={onToggleMasterMute} className={`pill-btn ${masterMuted ? 'active-rose' : ''}`}>
          <Music size={14} />
          <span>{masterMuted ? 'Unmute' : 'Mute'}</span>
        </button>

        <button onClick={onNext} className="pill-btn" title="Next Memory (Right Arrow)">
          <span>Next</span>
          <ChevronRight size={14} />
        </button>
      </div>

      <div
        className="glass-panel"
        style={{
          width: 'min(100%, 1020px)',
          padding: '8px 10px',
          borderRadius: 18,
        }}
      >
        <div className="filmstrip-scroll">
          {memories.map((item, idx) => (
            <button
              key={item.id || idx}
              ref={(el) => {
                thumbRefs.current[idx] = el;
              }}
              onClick={() => onSelectMemory(idx)}
              className={`film-item ${activeIndex === idx ? 'is-active' : ''}`}
              title={`Memory ${idx + 1} (${item.type.toUpperCase()})`}
            >
              {item.type === 'image' ? (
                <img src={item.src} alt={`Memory ${idx + 1}`} loading="lazy" />
              ) : (
                <VideoThumbCanvas videoEl={getVideoElement(idx)} width={96} height={116} />
              )}
              <span
                style={{
                  position: 'absolute',
                  bottom: 2,
                  right: 2,
                  fontSize: 9,
                  fontWeight: 700,
                  padding: '1px 4px',
                  borderRadius: 4,
                  background: 'rgba(6, 2, 14, 0.78)',
                  color: '#ffe5ad',
                }}
              >
                {item.type === 'video' ? `▶${idx + 1}` : idx + 1}
              </span>
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
