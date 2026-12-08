import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

const QUESTIONS = [
  {
    q: 'What is the most magical date on the December calendar?',
    options: ['10 December — Kavya’s Day!', '25 December', '1 December', '31 December'],
    correct: 0,
    note: '10 December always takes the crown! 👑',
  },
  {
    q: 'What makes Kavya shine in every room she enters?',
    options: ['Her effortless style & radiant energy', 'Her infectious laugh', 'Her unforgettable vibe', 'All of the above!'],
    correct: 3,
    note: 'Definitely all of the above! ✨',
  },
  {
    q: 'How many birthday wishes do you deserve today?',
    options: ['Just one', 'Ten', 'One hundred', 'Infinite wishes & fireworks!'],
    correct: 3,
    note: 'Infinite wishes and nonstop fireworks! 🎆',
  },
];

export default function StageQuiz({ audio, onContinue }) {
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState(null);

  const cur = QUESTIONS[step];
  const letters = ['A', 'B', 'C', 'D'];

  const handlePick = (idx) => {
    if (chosen !== null) return;
    setChosen(idx);
    audio?.playCelebrateChime?.();
  };

  const handleNext = () => {
    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
      setChosen(null);
    } else {
      onContinue();
    }
  };

  return (
    <div className="paper-stage">
      <h2 className="paper-heading">
        How Well Do You <span className="font-script" style={{ color: '#c92b3b' }}>Know Me?</span>
      </h2>
      <p className="paper-sub">
        Answer a few fun birthday questions — no pressure 😊
      </p>

      <div
        style={{
          marginTop: 22,
          marginBottom: 14,
          padding: '5px 14px',
          borderRadius: 999,
          background: '#f7e1e5',
          color: '#b82535',
          fontSize: 11.5,
          fontWeight: 700,
        }}
      >
        Question {step + 1} of {QUESTIONS.length}
      </div>

      <div
        style={{
          width: 'min(460px, 100%)',
          padding: '24px 22px',
          borderRadius: 22,
          background: '#fffefb',
          border: '1px solid rgba(58, 35, 40, 0.08)',
          boxShadow: '0 18px 42px rgba(68, 34, 42, 0.09)',
          textAlign: 'left',
        }}
      >
        <h3 className="font-editorial" style={{ fontSize: 20, color: '#3a2328', textAlign: 'center', marginBottom: 18 }}>
          {cur.q}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {cur.options.map((opt, idx) => {
            const isPicked = chosen === idx;
            const isRight = chosen !== null && idx === cur.correct;
            return (
              <button
                key={idx}
                onClick={() => handlePick(idx)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '11px 14px',
                  borderRadius: 14,
                  border: isRight
                    ? '1.5px solid #d93848'
                    : isPicked
                      ? '1.5px solid #e79ca2'
                      : '1px solid rgba(58, 35, 40, 0.09)',
                  background: isRight ? '#fff0f2' : '#fcf9f5',
                  color: '#3a2328',
                  fontSize: 13.5,
                  fontWeight: isRight ? 600 : 500,
                  cursor: chosen === null ? 'pointer' : 'default',
                  textAlign: 'left',
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: isRight ? '#d93848' : '#efe7de',
                    color: isRight ? '#fff' : '#6e5258',
                    fontSize: 11.5,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isRight ? <CheckCircle2 size={14} /> : letters[idx]}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {chosen !== null && (
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <p style={{ fontSize: 12.5, color: '#b82535', fontWeight: 600, marginBottom: 12 }}>
              {cur.note}
            </p>
            <button onClick={handleNext} className="btn-crimson-pill" style={{ padding: '10px 26px' }}>
              <span>{step + 1 < QUESTIONS.length ? 'Next Question →' : 'Continue →'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
