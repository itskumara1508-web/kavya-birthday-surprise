import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Music, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { MultiLayerAudioEngine } from './three/audioEngine.js';
import AmbientParticles from './components/AmbientParticles.jsx';
import StageGiftIntro from './components/stages/StageGiftIntro.jsx';
import StageSecretCode from './components/stages/StageSecretCode.jsx';
import StageCakeCut from './components/stages/StageCakeCut.jsx';
import StagePolaroidCamera from './components/stages/StagePolaroidCamera.jsx';
import StageBalloons from './components/stages/StageBalloons.jsx';
import StageMemoriesWall from './components/stages/StageMemoriesWall.jsx';
import StageLetters from './components/stages/StageLetters.jsx';
import StageQuiz from './components/stages/StageQuiz.jsx';
import StageFlipMatch from './components/stages/StageFlipMatch.jsx';
import StageScratchCard from './components/stages/StageScratchCard.jsx';
import StageFinaleCollage from './components/stages/StageFinaleCollage.jsx';

import BirthdayCanvas3D from './components/BirthdayCanvas3D.jsx';
import TopBar from './components/TopBar.jsx';
import BottomDock from './components/BottomDock.jsx';
import SoundMixerDrawer from './components/SoundMixerDrawer.jsx';
import MemoryGridModal from './components/MemoryGridModal.jsx';
import WishesDrawer from './components/WishesDrawer.jsx';

const STAGES = [
  'gift',
  'code',
  'cake',
  'camera',
  'balloons',
  'memories',
  'letters',
  'quiz',
  'match',
  'scratch',
  'finale',
];

export default function App() {
  const [mode, setMode] = useState('surprise'); // 'surprise' | 'world3d'
  const [stageIdx, setStageIdx] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [surpriseMuted, setSurpriseMuted] = useState(false);

  const surpriseAudioRef = useRef(null);
  const sceneRef = useRef(null);

  const [memories, setMemories] = useState([]);
  const [wishes, setWishes] = useState([]);

  // 3D World States
  const [act, setAct] = useState('opening');
  const [autoDirector, setAutoDirector] = useState(true);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [activeItem, setActiveItem] = useState(null);
  const [spotlightProgress, setSpotlightProgress] = useState(0);
  const [candlesLit, setCandlesLit] = useState(true);
  const [videoAudioEnabled, setVideoAudioEnabled] = useState(true);
  const [masterMuted, setMasterMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.85);
  const [audioLayers, setAudioLayers] = useState([]);
  const [hudHidden, setHudHidden] = useState(false);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [wishesOpen, setWishesOpen] = useState(false);

  useEffect(() => {
    const loadMemories = async () => {
      try {
        const r = await fetch('api/memories');
        if (r.ok) {
          const data = await r.json();
          if (data?.items) {
            setMemories(data.items);
            return;
          }
        }
      } catch {
        // Fallback to static manifest
      }
      try {
        const r = await fetch('media/manifest.json');
        if (r.ok) {
          const items = await r.json();
          if (Array.isArray(items)) setMemories(items);
        }
      } catch {
        // Ignore
      }
    };

    const loadWishes = async () => {
      const defaultWishes = [
        {
          id: 'wish-1',
          author: 'Birthday Tribute',
          message: 'Wishing Kavya Handa a radiant 10 December filled with laughter, magic, and unforgettable memories!',
          createdAt: '2026-12-10T00:00:00.000Z',
        },
        {
          id: 'wish-2',
          author: 'Stardust',
          message: 'May every candle you blow out today turn into a bright dream come true. Happy Birthday, Kavya!',
          createdAt: '2026-12-10T00:05:00.000Z',
        },
      ];
      try {
        const r = await fetch('api/wishes');
        if (r.ok) {
          const data = await r.json();
          if (Array.isArray(data)) {
            setWishes(data);
            return;
          }
        }
      } catch {
        // Static host fallback
      }
      try {
        const saved = JSON.parse(localStorage.getItem('kavya_wishes_v1') || 'null');
        setWishes(Array.isArray(saved) && saved.length > 0 ? saved : defaultWishes);
      } catch {
        setWishes(defaultWishes);
      }
    };

    loadMemories();
    loadWishes();

    return () => {
      surpriseAudioRef.current?.dispose();
      surpriseAudioRef.current = null;
    };
  }, []);

  const ensureSurpriseAudio = async () => {
    if (!surpriseAudioRef.current) {
      surpriseAudioRef.current = new MultiLayerAudioEngine();
    }
    await surpriseAudioRef.current.start();
    return surpriseAudioRef.current;
  };

  const handleBegin = async () => {
    const audio = await ensureSurpriseAudio();
    audio.playCelebrateChime();
    setStageIdx(1);
  };

  const handleUnlockSuccess = () => {
    setUnlocked(true);
    setStageIdx(2);
  };

  const toggleSurpriseMute = () => {
    if (!surpriseAudioRef.current) return;
    const muted = surpriseAudioRef.current.toggleMasterMute();
    setSurpriseMuted(muted);
  };

  const enter3DWorld = async (initialAct = 'opening') => {
    surpriseAudioRef.current?.dispose();
    surpriseAudioRef.current = null;
    setMode('world3d');
    setTimeout(async () => {
      await sceneRef.current?.startCelebration();
      if (initialAct !== 'opening') {
        sceneRef.current?.enterAct(initialAct);
      }
    }, 120);
  };

  const exit3DWorld = () => {
    setMode('surprise');
    setMixerOpen(false);
    setGalleryOpen(false);
    setWishesOpen(false);
    setTimeout(() => {
      ensureSurpriseAudio();
    }, 120);
  };

  // Keyboard shortcuts inside 3D World
  useEffect(() => {
    if (mode !== 'world3d') return undefined;
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') setHudHidden((v) => !v);
      if (e.key === 'ArrowRight') {
        sceneRef.current?.focusMemory(activeIndex < 0 ? 0 : activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        sceneRef.current?.focusMemory(activeIndex < 0 ? 0 : activeIndex - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        sceneRef.current?.launchFireworks(4);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, activeIndex]);

  const handleSpotlightChange = useCallback((idx, item) => {
    setActiveIndex(idx);
    setActiveItem(item);
  }, []);

  const handleToggleLayerMute = (id) => {
    const muted = sceneRef.current?.toggleLayerMute(id);
    setAudioLayers((prev) => prev.map((l) => (l.id === id ? { ...l, muted: Boolean(muted) } : l)));
  };

  const handleChangeLayerVolume = (id, val) => {
    sceneRef.current?.setLayerVolume(id, val);
    setAudioLayers((prev) => prev.map((l) => (l.id === id ? { ...l, volume: val } : l)));
  };

  const handleAddWish = async ({ author, message }) => {
    try {
      const res = await fetch('api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, message }),
      });
      if (res.ok) {
        const created = await res.json();
        setWishes((prev) => [created, ...prev]);
        sceneRef.current?.launchFireworks(6);
        return;
      }
    } catch {
      // Static host fallback
    }
    const entry = {
      id: `wish-${Date.now()}`,
      author: author || 'A Well-Wisher',
      message,
      createdAt: new Date().toISOString(),
    };
    setWishes((prev) => {
      const next = [entry, ...prev];
      try {
        localStorage.setItem('kavya_wishes_v1', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    sceneRef.current?.launchFireworks(6);
  };

  // ---------------- SURPRISE STATIONERY MODE (Video Flow) ----------------
  if (mode === 'surprise') {
    const stage = STAGES[stageIdx];
    const audio = surpriseAudioRef.current;

    return (
      <div className="paper-shell">
        <AmbientParticles />

        {/* Top Floating Header Bar */}
        <div
          style={{
            position: 'fixed',
            top: 14,
            left: 18,
            right: 18,
            zIndex: 30,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 999,
              background: 'rgba(255, 253, 249, 0.85)',
              border: '1px solid rgba(217, 56, 72, 0.16)',
              boxShadow: '0 6px 18px rgba(58, 35, 40, 0.08)',
              backdropFilter: 'blur(8px)',
              fontSize: 12,
              fontWeight: 600,
              color: '#5c4146',
            }}
          >
            <span>✨ Kavya Handa • 10 Dec</span>
          </div>

          <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            {unlocked && (
              <button
                onClick={() => enter3DWorld('opening')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  borderRadius: 999,
                  border: '1px solid rgba(217, 56, 72, 0.3)',
                  background: '#fff3f5',
                  color: '#c92b3b',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 6px 16px rgba(217, 56, 72, 0.14)',
                }}
              >
                <Sparkles size={13} />
                <span>3D Mode</span>
              </button>
            )}

            <button
              onClick={toggleSurpriseMute}
              aria-label="Toggle Music"
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '1px solid rgba(217, 56, 72, 0.25)',
                background: 'rgba(255, 253, 249, 0.9)',
                color: '#c92b3b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(58, 35, 40, 0.1)',
              }}
            >
              {surpriseMuted ? <VolumeX size={16} /> : <Music size={16} />}
            </button>
          </div>
        </div>

        {/* Active Stage */}
        {stage === 'gift' && <StageGiftIntro onBegin={handleBegin} />}
        {stage === 'code' && <StageSecretCode audio={audio} onUnlock={handleUnlockSuccess} />}
        {stage === 'cake' && <StageCakeCut audio={audio} onContinue={() => setStageIdx(3)} />}
        {stage === 'camera' && <StagePolaroidCamera audio={audio} onContinue={() => setStageIdx(4)} />}
        {stage === 'balloons' && <StageBalloons audio={audio} onContinue={() => setStageIdx(5)} />}
        {stage === 'memories' && (
          <StageMemoriesWall
            memories={memories}
            audio={audio}
            onOpen3D={() => enter3DWorld('memories')}
            onContinue={() => setStageIdx(6)}
          />
        )}
        {stage === 'letters' && <StageLetters audio={audio} onContinue={() => setStageIdx(7)} />}
        {stage === 'quiz' && <StageQuiz audio={audio} onContinue={() => setStageIdx(8)} />}
        {stage === 'match' && <StageFlipMatch audio={audio} onContinue={() => setStageIdx(9)} />}
        {stage === 'scratch' && <StageScratchCard audio={audio} onContinue={() => setStageIdx(10)} />}
        {stage === 'finale' && (
          <StageFinaleCollage
            memories={memories}
            onEnter3DWorld={() => enter3DWorld('finale')}
          />
        )}

        {/* Bottom Progress Dots (after 1012 unlock) */}
        {unlocked && (
          <div
            style={{
              position: 'fixed',
              bottom: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 25,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: '7px 14px',
              borderRadius: 999,
              background: 'rgba(255, 253, 249, 0.85)',
              border: '1px solid rgba(58, 35, 40, 0.08)',
              boxShadow: '0 6px 20px rgba(58, 35, 40, 0.08)',
            }}
          >
            {STAGES.slice(2).map((s, offset) => {
              const targetIdx = offset + 2;
              const active = stageIdx === targetIdx;
              return (
                <button
                  key={s}
                  onClick={() => setStageIdx(targetIdx)}
                  title={`Step ${offset + 1}`}
                  style={{
                    width: active ? 22 : 8,
                    height: 8,
                    borderRadius: 999,
                    border: 'none',
                    background: active ? '#d93848' : 'rgba(217, 56, 72, 0.25)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ---------------- FULLSCREEN 3D FINALE WORLD ----------------
  return (
    <>
      <BirthdayCanvas3D
        ref={sceneRef}
        started
        act={act}
        autoDirector={autoDirector}
        videoAudioEnabled={videoAudioEnabled}
        onActChange={setAct}
        onMemoriesLoaded={setMemories}
        onSpotlightChange={handleSpotlightChange}
        onSpotlightProgress={setSpotlightProgress}
        onCandlesChange={setCandlesLit}
        onAudioLayersReady={setAudioLayers}
      />

      {!hudHidden && (
        <div className="hud-shell">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <TopBar
              act={act}
              autoDirector={autoDirector}
              wishCount={wishes.length}
              wishesOpen={wishesOpen}
              onSelectAct={(next) => sceneRef.current?.enterAct(next)}
              onToggleAutoDirector={() => setAutoDirector((v) => !v)}
              onToggleWishes={() => setWishesOpen((v) => !v)}
              onHideHud={() => setHudHidden(true)}
            />
            <div className="hud-interactive" style={{ alignSelf: 'flex-start' }}>
              <button onClick={exit3DWorld} className="pill-btn glass-panel">
                <ArrowLeft size={13} />
                <span>Back to Surprise Cards</span>
              </button>
            </div>
          </div>

          {activeIndex >= 0 && activeItem && (
            <div
              className="glass-panel"
              style={{
                alignSelf: 'center',
                marginTop: 'auto',
                marginBottom: 12,
                padding: '10px 22px',
                borderRadius: 18,
                textAlign: 'center',
                minWidth: 270,
                maxWidth: 440,
                pointerEvents: 'none',
              }}
            >
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', color: '#ffd180', marginBottom: 3 }}>
                MEMORY {String(activeIndex + 1).padStart(2, '0')} / {memories.length} • {activeItem.type.toUpperCase()}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 8 }}>
                {activeItem.type === 'video'
                  ? `Kavya's Video Moment #${activeIndex + 1}${activeItem.hasAudio ? ' • Live Audio' : ''}`
                  : `Kavya's Photo Memory #${activeIndex + 1}`}
              </div>
              <div style={{ height: 3, borderRadius: 999, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${spotlightProgress}%`,
                    background: 'linear-gradient(90deg, #ffd180, #ff2d55)',
                    transition: 'width 0.12s linear',
                  }}
                />
              </div>
            </div>
          )}

          <BottomDock
            memories={memories}
            activeIndex={activeIndex}
            candlesLit={candlesLit}
            videoAudioEnabled={videoAudioEnabled}
            masterMuted={masterMuted}
            mixerOpen={mixerOpen}
            galleryOpen={galleryOpen}
            getVideoElement={(idx) => sceneRef.current?.getVideoElement(idx)}
            onPrev={() => sceneRef.current?.focusMemory(activeIndex < 0 ? 0 : activeIndex - 1)}
            onNext={() => sceneRef.current?.focusMemory(activeIndex < 0 ? 0 : activeIndex + 1)}
            onSelectMemory={(idx) => sceneRef.current?.focusMemory(idx)}
            onToggleCandles={() => sceneRef.current?.toggleCandles()}
            onFireworks={() => sceneRef.current?.launchFireworks(5)}
            onToggleVideoAudio={() => {
              const next = !videoAudioEnabled;
              setVideoAudioEnabled(next);
              sceneRef.current?.setVideoAudio(next);
            }}
            onToggleMixer={() => setMixerOpen((v) => !v)}
            onToggleGallery={() => setGalleryOpen((v) => !v)}
            onToggleMasterMute={() => {
              const muted = sceneRef.current?.toggleMasterMute();
              setMasterMuted(Boolean(muted));
            }}
          />
        </div>
      )}

      {hudHidden && (
        <button
          onClick={() => setHudHidden(false)}
          className="pill-btn glass-panel"
          style={{ position: 'fixed', right: 18, bottom: 18, zIndex: 30 }}
        >
          <Sparkles size={14} />
          <span>Show Controls (H)</span>
        </button>
      )}

      {mixerOpen && (
        <SoundMixerDrawer
          layers={audioLayers}
          masterVolume={masterVolume}
          drawVisualizer={(canvas) => sceneRef.current?.drawVisualizer(canvas)}
          onToggleLayerMute={handleToggleLayerMute}
          onChangeLayerVolume={handleChangeLayerVolume}
          onChangeMasterVolume={(val) => {
            setMasterVolume(val);
            sceneRef.current?.setMasterVolume(val);
          }}
          onClose={() => setMixerOpen(false)}
        />
      )}

      {galleryOpen && (
        <MemoryGridModal
          memories={memories}
          activeIndex={activeIndex}
          getVideoElement={(idx) => sceneRef.current?.getVideoElement(idx)}
          onSelectMemory={(idx) => sceneRef.current?.focusMemory(idx)}
          onClose={() => setGalleryOpen(false)}
        />
      )}

      {wishesOpen && (
        <WishesDrawer
          wishes={wishes}
          onAddWish={handleAddWish}
          onClose={() => setWishesOpen(false)}
        />
      )}
    </>
  );
}
