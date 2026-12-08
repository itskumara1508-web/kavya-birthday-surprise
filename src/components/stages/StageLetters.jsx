import { useState } from 'react';
import { Heart, X } from 'lucide-react';

const LETTERS = [
  {
    id: 0,
    title: 'Note I — Your Warmth',
    body: 'Kavya, some people light up a room without even trying. You have been doing that with your smile, your energy, and your kindness since day one. Never stop being so effortlessly wonderful.',
  },
  {
    id: 1,
    title: 'Note II — 10 December',
    body: 'On 10 December, the world got brighter because you arrived. Every memory captured in these photos and videos is a reminder of how much joy and laughter you bring to everyone around you.',
  },
  {
    id: 2,
    title: 'Note III — Endless Adventures',
    body: 'May this next chapter bring you bold adventures, concert nights, late-night laughs, peaceful mornings, and every single dream you secretly wish for when you blow out your candles.',
  },
  {
    id: 3,
    title: 'Note IV — Always Celebrate You',
    body: 'No ordinary birthday message felt enough—so here is a whole world built just for you. Happy Birthday, Kavya Handa! Keep shining brighter than every firework in the sky.',
  },
];

export default function StageLetters({ audio, onContinue }) {
  const [openedIds, setOpenedIds] = useState([]);
  const [activeLetter, setActiveLetter] = useState(null);

  const openEnvelope = (letter) => {
    audio?.playCelebrateChime?.();
    setActiveLetter(letter);
    if (!openedIds.includes(letter.id)) {
      setOpenedIds([...openedIds, letter.id]);
    }
  };

  return (
    <div className="paper-stage">
      <h2 className="paper-heading">
        A Little <span className="font-script" style={{ color: '#c92b3b' }}>Letter</span>
        <br />
        <span style={{ fontSize: '0.78em' }}>For You</span>
      </h2>
      <p className="paper-sub">Pick an envelope to read what’s inside 💌</p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(135px, 165px))',
          gap: 18,
          margin: '26px 0 22px',
          justifyContent: 'center',
        }}
      >
        {LETTERS.map((letter) => {
          const isRead = openedIds.includes(letter.id);
          return (
            <button
              key={letter.id}
              onClick={() => openEnvelope(letter)}
              style={{
                position: 'relative',
                height: 108,
                borderRadius: 12,
                border: isRead ? '1.5px solid rgba(217,56,72,0.45)' : '1px solid rgba(150,115,90,0.28)',
                background: 'linear-gradient(155deg, #f9f1e6, #eedec9)',
                boxShadow: '0 10px 24px rgba(70, 40, 35, 0.12)',
                cursor: 'pointer',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.18s ease',
              }}
            >
              {/* Envelope flap lines */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 54,
                  borderBottom: '1.5px solid rgba(175, 130, 105, 0.35)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background: 'rgba(255, 250, 244, 0.65)',
                }}
              />
              {/* Red heart wax seal */}
              <span
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: isRead ? '#e88b94' : '#d93848',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 10px rgba(185,37,53,0.35)',
                }}
              >
                <Heart size={13} fill="#fff" color="#fff" />
              </span>
              <span
                style={{
                  position: 'absolute',
                  bottom: 8,
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#825d52',
                }}
              >
                {isRead ? 'Opened ✓' : `Letter ${letter.id + 1}`}
              </span>
            </button>
          );
        })}
      </div>

      <p style={{ fontSize: 12, color: '#7a686d', marginBottom: 16 }}>
        ♥ {openedIds.length} of {LETTERS.length} letters read
      </p>

      <button onClick={onContinue} className="btn-blush-pill">
        <span>Continue</span>
        <span>→</span>
      </button>

      {activeLetter && (
        <div
          onClick={() => setActiveLetter(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            background: 'rgba(34, 18, 22, 0.56)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: 'min(430px, 100%)',
              padding: '32px 28px 28px',
              borderRadius: 18,
              background: '#fffdf9',
              border: '1px solid rgba(217,56,72,0.22)',
              boxShadow: '0 24px 60px rgba(40, 15, 22, 0.25)',
              textAlign: 'center',
            }}
          >
            <button
              onClick={() => setActiveLetter(null)}
              aria-label="Close letter"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '1px solid rgba(0,0,0,0.1)',
                background: '#faf2ee',
                color: '#5c4146',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={14} />
            </button>
            <div style={{ fontSize: 10.5, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#c92b3b', fontWeight: 700, marginBottom: 12 }}>
              {activeLetter.title}
            </div>
            <p className="font-script" style={{ fontSize: 22, lineHeight: 1.55, color: '#3a2328', marginBottom: 18 }}>
              {activeLetter.body}
            </p>
            <Heart size={15} fill="#f27d8b" color="#f27d8b" />
          </div>
        </div>
      )}
    </div>
  );
}
