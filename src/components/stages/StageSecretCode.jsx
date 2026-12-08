import { useEffect, useState } from 'react';
import { Delete, Heart } from 'lucide-react';

export default function StageSecretCode({ audio, onUnlock }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [checking, setChecking] = useState(false);

  const verifyCode = async (candidate) => {
    setChecking(true);
    try {
      const res = await fetch('api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: candidate }),
      });
      if (res.ok) {
        audio?.playCelebrateChime?.();
        onUnlock();
        return;
      }
      // Static hosting (e.g. GitHub Pages) returns 404/405 for POST /api/unlock
      if (res.status === 404 || res.status === 405) {
        if (candidate === '1012') {
          audio?.playCelebrateChime?.();
          onUnlock();
          return;
        }
      }
    } catch {
      if (candidate === '1012') {
        audio?.playCelebrateChime?.();
        onUnlock();
        return;
      }
    } finally {
      setChecking(false);
    }

    audio?.playErrorBuzz?.();
    setShake(true);
    setError('Wrong code — try her birthday date (DDMM)');
    setTimeout(() => {
      setShake(false);
      setCode('');
    }, 420);
  };

  const pushDigit = (digit) => {
    if (checking || code.length >= 4) return;
    audio?.playKeyBeep?.(560 + code.length * 90);
    const next = code + digit;
    setCode(next);
    if (error) setError('');
    if (next.length === 4) {
      setTimeout(() => verifyCode(next), 140);
    }
  };

  const popDigit = () => {
    if (checking || code.length === 0) return;
    audio?.playKeyBeep?.(420);
    setCode((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (/^[0-9]$/.test(e.key)) pushDigit(e.key);
      else if (e.key === 'Backspace') popDigit();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="paper-stage">
      {/* Taped Polaroid of Kavya */}
      <div className="polaroid-card" style={{ width: 158, transform: 'rotate(-2deg)', marginBottom: 16 }}>
        <span className="washi-tape" />
        <div style={{ width: '100%', aspectRatio: '4 / 4.6', overflow: 'hidden', borderRadius: 2 }}>
          <img
            src="media/hero/kavya-hero.jpg"
            alt="Kavya Handa"
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
          />
        </div>
        <div className="font-script" style={{ marginTop: 6, fontSize: 13, color: '#6b4d53' }}>
          Kavya • 10 Dec
        </div>
      </div>

      <Heart size={13} fill="#d93848" color="#d93848" style={{ marginBottom: 8 }} />

      <h2 className="paper-heading" style={{ fontSize: 'clamp(26px, 4vw, 36px)' }}>
        Enter Your
        <br />
        <span className="font-script" style={{ color: '#c92b3b', fontSize: '1.12em' }}>
          Secret Code
        </span>
      </h2>

      {/* 4 Dot Indicators */}
      <div className={shake ? 'shake-error' : ''} style={{ display: 'flex', gap: 14, margin: '18px 0 18px' }}>
        {[0, 1, 2, 3].map((idx) => {
          const filled = idx < code.length;
          return (
            <span
              key={idx}
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                border: '1.5px solid #d93848',
                background: filled ? '#d93848' : 'transparent',
                transform: filled ? 'scale(1.12)' : 'scale(1)',
                transition: 'all 0.15s ease',
              }}
            />
          );
        })}
      </div>

      {error && (
        <p style={{ fontSize: 12, color: '#c92b3b', fontWeight: 600, marginBottom: 10 }}>
          {error}
        </p>
      )}

      {/* Circular Keypad */}
      <div className="keypad-card">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 56px)', gap: 12 }}>
          {keys.map((k) => (
            <button key={k} type="button" onClick={() => pushDigit(k)} className="keypad-btn">
              {k}
            </button>
          ))}
          <div />
          <button type="button" onClick={() => pushDigit('0')} className="keypad-btn">
            0
          </button>
          <button
            type="button"
            onClick={popDigit}
            className="keypad-btn"
            aria-label="Backspace"
            style={{ background: '#e14957', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Delete size={17} />
          </button>
        </div>
      </div>

      <p style={{ marginTop: 14, fontSize: 11.5, color: '#8f7b80' }}>
        Hint: 10 December (4-digit passcode)
      </p>
    </div>
  );
}
