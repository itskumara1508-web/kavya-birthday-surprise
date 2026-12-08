import { useEffect, useRef, useState } from 'react';

export default function StageScratchCard({ audio, onContinue }) {
  const canvasRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [percent, setPercent] = useState(0);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#f02b63');
    grad.addColorStop(0.5, '#d91b4c');
    grad.addColorStop(1, '#ff4c79');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle sparkle overlay text
    ctx.fillStyle = 'rgba(255, 240, 220, 0.9)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch to reveal', canvas.width / 2, canvas.height / 2 - 8);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('✨ KAVYA • 10 DECEMBER ✨', canvas.width / 2, canvas.height / 2 + 16);
  }, []);

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Measure cleared percentage
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16;
    const totalSampled = pixels.length / (4 * step);
    for (let i = 3; i < pixels.length; i += 4 * step) {
      if (pixels[i] < 128) cleared++;
    }
    const pct = Math.min(100, Math.round((cleared / totalSampled) * 100));
    setPercent(pct);
    if (pct >= 42 && !revealed) {
      setRevealed(true);
      audio?.playCelebrateChime?.();
    }
  };

  return (
    <div className="paper-stage">
      <h2 className="paper-heading">
        It&apos;s Your <span className="font-script" style={{ color: '#c92b3b' }}>Birthday!</span>
      </h2>
      <p className="paper-sub">
        Scratch the card to see what special surprise is waiting for you 🎁
      </p>

      <div
        style={{
          position: 'relative',
          width: 286,
          height: 286,
          margin: '24px 0 22px',
          borderRadius: 22,
          overflow: 'hidden',
          border: '6px solid #fffefb',
          boxShadow: '0 22px 54px rgba(185, 37, 53, 0.24)',
          background: '#1e0e14',
        }}
      >
        {/* Underlying Surprise Portrait */}
        <img
          src="media/hero/kavya-hero.jpg"
          alt="Kavya Handa Surprise"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
            display: 'block',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            padding: '18px 14px 12px',
            background: 'linear-gradient(to top, rgba(16,6,10,0.88), transparent)',
            color: '#fff',
          }}
        >
          <div className="font-script" style={{ fontSize: 19, color: '#ffd68a' }}>
            Happy Birthday Kavya!
          </div>
          <div style={{ fontSize: 11, opacity: 0.9 }}>10 December • Queen of the Night ✨</div>
        </div>

        {/* Foil Scratch Layer */}
        <canvas
          ref={canvasRef}
          width={286}
          height={286}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (isDrawingRef.current) scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
          }}
          onPointerLeave={() => {
            isDrawingRef.current = false;
          }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            cursor: revealed ? 'default' : 'crosshair',
            opacity: revealed ? 0 : 1,
            transition: 'opacity 0.55s ease',
            pointerEvents: revealed ? 'none' : 'auto',
            touchAction: 'none',
          }}
        />
      </div>

      {revealed ? (
        <button onClick={onContinue} className="btn-crimson-pill">
          <span>See Your Grand Finale Collage →</span>
        </button>
      ) : (
        <p style={{ fontSize: 12.5, color: '#8f7b80' }}>
          ♥ Scratch across the red card ({percent}% revealed)
        </p>
      )}
    </div>
  );
}
