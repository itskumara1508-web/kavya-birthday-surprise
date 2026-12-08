import { useState } from 'react';

const BALLOONS = [
  { id: 0, word: 'You', color: '#e54e5d', delay: '0s' },
  { id: 1, word: 'are', color: '#f3b749', delay: '0.4s' },
  { id: 2, word: 'so', color: '#ee7c4b', delay: '0.8s' },
  { id: 3, word: 'Special', color: '#f39ca6', delay: '0.2s' },
];

export default function StageBalloons({ audio, onContinue }) {
  const [popped, setPopped] = useState([]);

  const handlePop = (id) => {
    if (popped.includes(id)) return;
    audio?.playBalloonPop?.();
    const next = [...popped, id];
    setPopped(next);
    if (next.length === BALLOONS.length) {
      audio?.playCelebrateChime?.();
    }
  };

  const remaining = BALLOONS.length - popped.length;

  return (
    <div className="paper-stage">
      <h2 className="paper-heading">
        Pop the <span className="font-script" style={{ color: '#c92b3b' }}>Balloons!</span>
      </h2>
      <p className="paper-sub">Tap all 4 balloons to reveal a special message ♥</p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 130px)',
          gap: '24px 48px',
          margin: '34px 0 30px',
          justifyContent: 'center',
        }}
      >
        {BALLOONS.map((b) => {
          const isPopped = popped.includes(b.id);
          return (
            <div
              key={b.id}
              style={{
                height: 112,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isPopped ? (
                <span
                  className="font-script"
                  style={{
                    fontSize: 32,
                    color: '#c92b3b',
                    animation: 'stageRise 0.35s ease',
                  }}
                >
                  {b.word}
                </span>
              ) : (
                <button
                  onClick={() => handlePop(b.id)}
                  aria-label={`Pop balloon ${b.id + 1}`}
                  style={{
                    position: 'relative',
                    width: 64,
                    height: 78,
                    borderRadius: '50% 50% 48% 48%',
                    border: 'none',
                    background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.65) 0%, ${b.color} 45%, #a82032 100%)`,
                    boxShadow: '0 14px 26px rgba(80, 30, 40, 0.16)',
                    cursor: 'pointer',
                    animation: `floatBob 3s ease-in-out ${b.delay} infinite`,
                  }}
                >
                  {/* Cute kawaii eyes */}
                  <span style={{ position: 'absolute', top: '44%', left: '34%', width: 4, height: 4, borderRadius: '50%', background: '#2b181d' }} />
                  <span style={{ position: 'absolute', top: '44%', right: '34%', width: 4, height: 4, borderRadius: '50%', background: '#2b181d' }} />
                  {/* Balloon string */}
                  <span
                    style={{
                      position: 'absolute',
                      left: '50%',
                      bottom: -26,
                      width: 1.5,
                      height: 26,
                      background: 'rgba(120, 90, 95, 0.45)',
                    }}
                  />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {remaining > 0 ? (
        <p style={{ fontSize: 12.5, color: '#8f7b80' }}>
          ♥ {remaining} balloon{remaining > 1 ? 's' : ''} left to pop
        </p>
      ) : (
        <button onClick={onContinue} className="btn-blush-pill">
          <span>Continue</span>
          <span>→</span>
        </button>
      )}
    </div>
  );
}
