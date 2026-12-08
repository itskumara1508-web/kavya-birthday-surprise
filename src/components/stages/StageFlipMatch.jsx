import { useEffect, useState } from 'react';

const SYMBOLS = ['🎂', '🎈', '🎁', '💖', '✨', '🥂', '👑', '🌸'];

function createShuffledDeck() {
  const deck = [...SYMBOLS, ...SYMBOLS].map((icon, idx) => ({
    uid: idx,
    icon,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function StageFlipMatch({ audio, onContinue }) {
  const [cards, setCards] = useState(createShuffledDeck);
  const [flippedIds, setFlippedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [locked, setLocked] = useState(false);

  const matchedCount = cards.filter((c) => c.matched).length / 2;
  const allMatched = matchedCount === SYMBOLS.length;

  useEffect(() => {
    if (allMatched) return undefined;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [allMatched]);

  const handleFlip = (card) => {
    if (locked || card.matched || flippedIds.includes(card.uid)) return;
    audio?.playKeyBeep?.(620);
    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [aId, bId] = nextFlipped;
      const a = cards.find((c) => c.uid === aId);
      const b = cards.find((c) => c.uid === bId);
      if (a && b && a.icon === b.icon) {
        setTimeout(() => {
          audio?.playCelebrateChime?.();
          setCards((prev) =>
            prev.map((c) => (c.uid === aId || c.uid === bId ? { ...c, matched: true } : c))
          );
          setFlippedIds([]);
          setLocked(false);
        }, 280);
      } else {
        setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  return (
    <div className="paper-stage">
      <h2 className="paper-heading">
        Flip and <span className="font-script" style={{ color: '#c92b3b' }}>Match</span>
      </h2>
      <p className="paper-sub">Flip the cards and find matching birthday pairs!</p>

      <div style={{ display: 'flex', gap: 10, margin: '14px 0 18px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="keypad-card" style={{ padding: '6px 14px', borderRadius: 999, fontSize: 12 }}>
          Moves: <strong>{moves}</strong>
        </span>
        <span className="keypad-card" style={{ padding: '6px 14px', borderRadius: 999, fontSize: 12 }}>
          Matches: <strong>{matchedCount}/8</strong>
        </span>
        <span className="keypad-card" style={{ padding: '6px 14px', borderRadius: 999, fontSize: 12 }}>
          Time: <strong>{seconds}s</strong>
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(62px, 76px))',
          gap: 10,
          marginBottom: 20,
        }}
      >
        {cards.map((card) => {
          const isFlipped = card.matched || flippedIds.includes(card.uid);
          return (
            <div
              key={card.uid}
              onClick={() => handleFlip(card)}
              className={`flip-card ${isFlipped ? 'is-flipped' : ''}`}
              style={{ height: 78 }}
            >
              <div className="flip-card-inner">
                <div
                  className="flip-face"
                  style={{
                    background: 'linear-gradient(145deg, #f3dcba, #e7c697)',
                    border: '1.5px solid rgba(185, 136, 70, 0.45)',
                    boxShadow: '0 6px 14px rgba(80, 50, 20, 0.12)',
                    fontSize: 18,
                    color: '#a36e2c',
                  }}
                >
                  ✦
                </div>
                <div
                  className="flip-face flip-back"
                  style={{
                    background: card.matched ? '#fff0f3' : '#fffdf9',
                    border: card.matched ? '2px solid #d93848' : '1.5px solid #e7c697',
                    fontSize: 28,
                    boxShadow: '0 6px 16px rgba(58, 35, 40, 0.12)',
                  }}
                >
                  {card.icon}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        {allMatched ? (
          <button onClick={onContinue} className="btn-crimson-pill">
            <span>All Matched! Continue →</span>
          </button>
        ) : (
          <button onClick={onContinue} className="btn-blush-pill">
            <span>Continue →</span>
          </button>
        )}
      </div>
    </div>
  );
}
