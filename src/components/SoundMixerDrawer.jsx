import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function SoundMixerDrawer({
  layers,
  masterVolume,
  drawVisualizer,
  onToggleLayerMute,
  onChangeLayerVolume,
  onChangeMasterVolume,
  onClose,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const render = () => {
      if (canvasRef.current) {
        drawVisualizer(canvasRef.current);
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [drawVisualizer]);

  return (
    <aside
      className="glass-drawer hud-interactive"
      style={{
        position: 'fixed',
        right: 20,
        bottom: 148,
        width: 'min(370px, calc(100vw - 40px))',
        padding: 18,
        borderRadius: 22,
        zIndex: 35,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h3 style={{ fontSize: 14.5, fontWeight: 700, color: '#ffd27d' }}>
            5-Layer Spatial Sound Studio
          </h3>
          <p style={{ fontSize: 11.5, color: 'rgba(255,235,246,0.62)', marginTop: 2 }}>
            Web Audio Synth + Auto-Ducking Video Bus
          </p>
        </div>
        <button
          onClick={onClose}
          className="pill-btn"
          style={{ width: 28, height: 28, padding: 0, justifyContent: 'center' }}
          aria-label="Close mixer"
        >
          <X size={14} />
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={332}
        height={56}
        style={{
          width: '100%',
          height: 56,
          borderRadius: 12,
          background: 'rgba(255,255,255,0.04)',
          marginBottom: 14,
          display: 'block',
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {layers.map((layer) => (
          <div
            key={layer.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '48px 1fr 96px',
              alignItems: 'center',
              gap: 10,
              fontSize: 12,
            }}
          >
            <button
              onClick={() => onToggleLayerMute(layer.id)}
              className={`pill-btn ${layer.muted ? '' : 'soft-gold'}`}
              style={{ padding: '4px 8px', justifyContent: 'center', fontSize: 10.5 }}
            >
              {layer.muted ? 'OFF' : 'ON'}
            </button>
            <span
              style={{
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                color: layer.muted ? 'rgba(255,255,255,0.45)' : '#fff8fc',
              }}
            >
              {layer.name}
            </span>
            <input
              type="range"
              className="luxe-range"
              min="0"
              max="1"
              step="0.01"
              value={layer.volume}
              onChange={(e) => onChangeLayerVolume(layer.id, parseFloat(e.target.value))}
            />
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontSize: 12,
          fontWeight: 600,
          color: '#ffe8ba',
        }}
      >
        <span>Master Output</span>
        <input
          type="range"
          className="luxe-range"
          style={{ flex: 1 }}
          min="0"
          max="1"
          step="0.01"
          value={masterVolume}
          onChange={(e) => onChangeMasterVolume(parseFloat(e.target.value))}
        />
      </div>
    </aside>
  );
}
