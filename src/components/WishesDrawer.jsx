import { useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';

export default function WishesDrawer({ wishes, onAddWish, onClose }) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAddWish({ author: author.trim(), message: message.trim() });
      setAuthor('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside
      className="glass-drawer hud-interactive"
      style={{
        position: 'fixed',
        left: 20,
        top: 78,
        bottom: 148,
        width: 'min(360px, calc(100vw - 40px))',
        padding: 18,
        borderRadius: 22,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        zIndex: 35,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 className="font-editorial" style={{ fontSize: 20, color: '#ffd27d' }}>
            Birthday Wishes Wall
          </h3>
          <p style={{ fontSize: 11.5, color: 'rgba(255,235,246,0.62)' }}>
            For Kavya Handa • 10 December
          </p>
        </div>
        <button
          onClick={onClose}
          className="pill-btn"
          style={{ width: 28, height: 28, padding: 0, justifyContent: 'center' }}
          aria-label="Close wishes"
        >
          <X size={14} />
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          maxLength={48}
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,210,125,0.24)',
            borderRadius: 12,
            padding: '8px 12px',
            color: '#fff',
            fontSize: 12.5,
            outline: 'none',
          }}
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write a birthday wish for Kavya..."
          rows={3}
          maxLength={280}
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,210,125,0.24)',
            borderRadius: 12,
            padding: '8px 12px',
            color: '#fff',
            fontSize: 12.5,
            resize: 'none',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={submitting || !message.trim()}
          className="pill-btn active-gold"
          style={{ justifyContent: 'center', padding: '9px 14px', opacity: message.trim() ? 1 : 0.6 }}
        >
          <Send size={13} />
          <span>{submitting ? 'Sending...' : 'Send Wish & Fireworks'}</span>
        </button>
      </form>

      <div className="luxe-scroll" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4 }}>
        {wishes.map((w) => (
          <div
            key={w.id}
            style={{
              padding: '11px 13px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, color: '#ffd27d', fontSize: 11.5, fontWeight: 700 }}>
              <Sparkles size={11} />
              <span>{w.author}</span>
            </div>
            <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'rgba(255,244,250,0.88)' }}>
              {w.message}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}
