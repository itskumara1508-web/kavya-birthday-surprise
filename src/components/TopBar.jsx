import { Clapperboard, Eye, Heart, Pause } from 'lucide-react';

const ACTS = [
  { id: 'opening', label: '1. Awakening' },
  { id: 'cake', label: '2. Cake & Wish' },
  { id: 'memories', label: '3. 20 Memories' },
  { id: 'finale', label: '4. Fireworks' },
  { id: 'free', label: 'Free Orbit' },
];

export default function TopBar({
  act,
  autoDirector,
  wishCount,
  wishesOpen,
  onSelectAct,
  onToggleAutoDirector,
  onToggleWishes,
  onHideHud,
}) {
  return (
    <header
      className="hud-interactive"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <div
        className="glass-panel"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '6px 15px 6px 8px',
          borderRadius: 999,
        }}
      >
        <img
          src="media/hero/kavya-hero.jpg"
          alt="Kavya Handa"
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            objectFit: 'cover',
            objectPosition: 'center top',
            border: '1.5px solid #ff2d55',
            boxShadow: '0 0 12px rgba(255,45,85,0.55)',
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <strong style={{ fontSize: 12.5, letterSpacing: '0.15em', color: '#ffd180' }}>
            KAVYA HANDA
          </strong>
          <span style={{ fontSize: 10, letterSpacing: '0.14em', color: 'rgba(236,238,255,0.65)' }}>
            10 DECEMBER • CRIMSON STAGE
          </span>
        </div>
      </div>

      <nav
        aria-label="Show Acts"
        className="glass-panel"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          padding: 5,
          borderRadius: 999,
          flexWrap: 'wrap',
        }}
      >
        {ACTS.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectAct(item.id)}
            className={`pill-btn ${act === item.id ? 'active-gold' : ''}`}
            style={{ border: act === item.id ? 'none' : '1px solid transparent', padding: '6px 13px' }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={onToggleAutoDirector}
          className={`pill-btn ${autoDirector ? 'soft-gold' : ''}`}
          title="Toggle Auto-Director Choreography"
        >
          {autoDirector ? <Clapperboard size={14} /> : <Pause size={14} />}
          <span>{autoDirector ? 'Auto Tour' : 'Paused'}</span>
        </button>

        <button
          onClick={onToggleWishes}
          className={`pill-btn ${wishesOpen ? 'active-rose' : ''}`}
          title="Birthday Wishes Wall"
        >
          <Heart size={14} />
          <span>Wishes ({wishCount})</span>
        </button>

        <button onClick={onHideHud} className="pill-btn" title="Cinema Mode (H)">
          <Eye size={14} />
        </button>
      </div>
    </header>
  );
}
