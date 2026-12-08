import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);

const app = express();
app.use(express.json({ limit: '1mb' }));

const DATA_DIR = path.join(__dirname, 'data');
const WISHES_PATH = path.join(DATA_DIR, 'wishes.json');
const MANIFEST_PATH = path.join(__dirname, 'media', 'manifest.json');
const DIST_DIR = path.join(__dirname, 'dist');

function ensureWishesFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(WISHES_PATH)) {
    const initialWishes = [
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
    fs.writeFileSync(WISHES_PATH, JSON.stringify(initialWishes, null, 2));
  }
}

ensureWishesFile();

const TOUR_PASSCODE = '1012';

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    celebrant: 'Kavya Handa',
    date: '10 December',
    heroImage: '/media/hero/kavya-hero.jpg',
  });
});

app.post('/api/unlock', (req, res) => {
  const code = String(req.body?.password || '').trim();
  if (code === TOUR_PASSCODE) {
    return res.json({ unlocked: true });
  }
  return res.status(401).json({ unlocked: false, error: 'Incorrect passcode' });
});

app.get('/api/memories', (_req, res) => {
  try {
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf-8');
    const items = JSON.parse(raw).map((item, idx) => ({
      ...item,
      index: idx,
      title: item.type === 'video'
        ? `Video Memory #${idx + 1}`
        : `Photo Memory #${idx + 1}`,
    }));
    res.json({
      celebrant: 'Kavya Handa',
      birthdayDate: '10 December',
      total: items.length,
      photos: items.filter((i) => i.type === 'image').length,
      videos: items.filter((i) => i.type === 'video').length,
      items,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load memories manifest' });
  }
});

app.get('/api/wishes', (_req, res) => {
  try {
    const raw = fs.readFileSync(WISHES_PATH, 'utf-8');
    res.json(JSON.parse(raw));
  } catch {
    res.json([]);
  }
});

app.post('/api/wishes', (req, res) => {
  const author = String(req.body?.author || '').trim().slice(0, 48) || 'A Well-Wisher';
  const message = String(req.body?.message || '').trim().slice(0, 280);
  if (!message) {
    return res.status(400).json({ error: 'Please write a birthday wish message.' });
  }
  try {
    const current = JSON.parse(fs.readFileSync(WISHES_PATH, 'utf-8'));
    const entry = {
      id: `wish-${Date.now()}`,
      author,
      message,
      createdAt: new Date().toISOString(),
    };
    current.unshift(entry);
    fs.writeFileSync(WISHES_PATH, JSON.stringify(current, null, 2));
    res.status(201).json(entry);
  } catch {
    res.status(500).json({ error: 'Failed to save wish' });
  }
});

// Express static handles HTTP Range requests (206 Partial Content) for .mp4 automatically
app.use('/media', express.static(path.join(__dirname, 'media'), {
  maxAge: '1h',
  acceptRanges: true,
}));

app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  maxAge: '1d',
}));

// Serve React Vite production bundle
app.use(express.static(DIST_DIR));

app.get('/{*splat}', (_req, res) => {
  const indexFile = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexFile)) {
    res.sendFile(indexFile);
  } else {
    res.status(503).send('React production build not found. Run `npm run build` first.');
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Kavya Handa 3D React+Node server running at http://127.0.0.1:${PORT}`);
});
