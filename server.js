const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = process.env.PORT || 10000;
const JSONBIN_MASTER_KEY = process.env.JSONBIN_MASTER_KEY;
const JSONBIN_BIN_ID = process.env.JSONBIN_BIN_ID;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';

app.use(cors({
  origin(origin, callback) {
    // Permit server-to-server/health checks and configured GitHub Pages origin.
    if (!origin || origin === ALLOWED_ORIGIN || /^https:\/\/[a-z0-9-]+\.github\.io$/i.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed by CORS: ' + origin));
  },
  methods: ['GET', 'PUT', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

function checkConfig(res) {
  if (!JSONBIN_MASTER_KEY || !JSONBIN_BIN_ID) {
    res.status(503).json({
      error: 'Ο διακομιστής δεν έχει ρυθμιστεί. Έλεγξε τα JSONBIN_MASTER_KEY και JSONBIN_BIN_ID στο Render.'
    });
    return false;
  }
  return true;
}

function jsonBinHeaders() {
  return {
    'Content-Type': 'application/json',
    'X-Master-Key': JSONBIN_MASTER_KEY
  };
}

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'GKARAS ROBOTICS API' });
});

app.get('/api/data', async (req, res) => {
  if (!checkConfig(res)) return;
  try {
    const upstream = await fetch(
      `https://api.jsonbin.io/v3/b/${encodeURIComponent(JSONBIN_BIN_ID)}/latest`,
      { headers: jsonBinHeaders() }
    );
    const body = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: body.message || body.error || `JSONBin GET failed (${upstream.status})`
      });
    }
    return res.json({ record: body.record ?? null });
  } catch (err) {
    console.error('JSONBin read error:', err);
    return res.status(502).json({ error: 'Αδυναμία ανάγνωσης από JSONBin.' });
  }
});

app.put('/api/data', async (req, res) => {
  if (!checkConfig(res)) return;
  const state = req.body && req.body.state;
  if (!state || typeof state !== 'object' || !state.data || !state.config) {
    return res.status(400).json({ error: 'Μη έγκυρα δεδομένα εφαρμογής.' });
  }
  try {
    const upstream = await fetch(
      `https://api.jsonbin.io/v3/b/${encodeURIComponent(JSONBIN_BIN_ID)}`,
      {
        method: 'PUT',
        headers: jsonBinHeaders(),
        body: JSON.stringify(state)
      }
    );
    const body = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: body.message || body.error || `JSONBin PUT failed (${upstream.status})`
      });
    }
    return res.json({ ok: true, message: 'Αποθηκεύτηκε στο JSONBin.' });
  } catch (err) {
    console.error('JSONBin write error:', err);
    return res.status(502).json({ error: 'Αδυναμία αποθήκευσης στο JSONBin.' });
  }
});

app.listen(PORT, () => {
  console.log(`GKARAS ROBOTICS API listening on ${PORT}`);
});
