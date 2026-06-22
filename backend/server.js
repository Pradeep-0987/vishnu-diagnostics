/**
 * Vishnu Diagnostics — Backend API Server
 * Node.js + Express
 * Data stored in: tests.json (flat-file JSON database)
 *
 * Routes:
 *   GET    /api/tests          — List all tests (with optional ?search=&category=)
 *   GET    /api/tests/categories — List all unique categories
 *   GET    /api/tests/:id      — Single test by id
 *   POST   /api/tests          — Add a new test (Admin)
 *   PUT    /api/tests/:id      — Update a test (Admin)
 *   DELETE /api/tests/:id      — Delete a test (Admin)
 */

const express  = require('express');
const fs       = require('fs');
const path     = require('path');
const cors     = require('cors');

const app  = express();
const PORT = process.env.PORT || 3001;
const DB   = path.join(__dirname, 'tests.json');
const { getReply } = require('./chatbotService');

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the frontend folder as static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── Helper: read/write JSON "database" ──────────────────────────────────────
function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB, 'utf8'));
  } catch (e) {
    return [];
  }
}

function writeDB(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2), 'utf8');
}

function generateId(tests) {
  const nums = tests
    .map(t => parseInt(t.id.replace('t', ''), 10))
    .filter(n => !isNaN(n));
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return 't' + String(next).padStart(3, '0');
}

// ── Routes ───────────────────────────────────────────────────────────────────

// GET /api/tests  — all tests, supports ?search= and ?category=
app.get('/api/tests', (req, res) => {
  let tests = readDB();

  const { search, category } = req.query;

  if (search) {
    const q = search.toLowerCase();
    tests = tests.filter(t => t.name.toLowerCase().includes(q));
  }

  if (category && category !== 'All') {
    tests = tests.filter(t => t.category === category);
  }

  res.json({ success: true, count: tests.length, data: tests });
});

// GET /api/tests/categories  — unique category list
app.get('/api/tests/categories', (req, res) => {
  const tests      = readDB();
  const categories = ['All', ...new Set(tests.map(t => t.category).filter(Boolean))].sort();
  res.json({ success: true, data: categories });
});

// GET /api/tests/:id  — single test
app.get('/api/tests/:id', (req, res) => {
  const tests = readDB();
  const test  = tests.find(t => t.id === req.params.id);
  if (!test) return res.status(404).json({ success: false, message: 'Test not found' });
  res.json({ success: true, data: test });
});

// POST /api/tests  — add new test
app.post('/api/tests', (req, res) => {
  const { name, price, method, sampleType, tat, category } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ success: false, message: 'name and price are required' });
  }

  const tests  = readDB();
  const newId  = generateId(tests);
  const newTest = {
    id: newId,
    name: name.trim(),
    price: Number(price),
    method: (method || '').trim(),
    sampleType: (sampleType || '').trim(),
    tat: (tat || '').trim(),
    category: (category || 'Other').trim()
  };

  tests.push(newTest);
  writeDB(tests);

  res.status(201).json({ success: true, data: newTest });
});

// PUT /api/tests/:id  — update test
app.put('/api/tests/:id', (req, res) => {
  const tests = readDB();
  const idx   = tests.findIndex(t => t.id === req.params.id);

  if (idx === -1) return res.status(404).json({ success: false, message: 'Test not found' });

  const { name, price, method, sampleType, tat, category } = req.body;

  tests[idx] = {
    ...tests[idx],
    ...(name       !== undefined && { name: name.trim() }),
    ...(price      !== undefined && { price: Number(price) }),
    ...(method     !== undefined && { method: method.trim() }),
    ...(sampleType !== undefined && { sampleType: sampleType.trim() }),
    ...(tat        !== undefined && { tat: tat.trim() }),
    ...(category   !== undefined && { category: category.trim() })
  };

  writeDB(tests);
  res.json({ success: true, data: tests[idx] });
});

// DELETE /api/tests/:id  — delete test
app.delete('/api/tests/:id', (req, res) => {
  const tests    = readDB();
  const filtered = tests.filter(t => t.id !== req.params.id);

  if (filtered.length === tests.length) {
    return res.status(404).json({ success: false, message: 'Test not found' });
  }

  writeDB(filtered);
  res.json({ success: true, message: 'Test deleted' });
});

// Chatbot endpoint — simple rule-based responder
app.post('/api/chatbot/message', async (req, res) => {
  try {
    const { message } = req.body || {};
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }
    const reply = await getReply(message);
    return res.json({ success: true, reply });
  } catch (err) {
    console.error('Chatbot error:', err);
    return res.status(500).json({ success: false, message: 'Chatbot error' });
  }
});

// Fallback: serve frontend for any unmatched route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Vishnu Diagnostics API running at http://localhost:${PORT}`);
  console.log(`   GET  /api/tests`);
  console.log(`   GET  /api/tests/categories`);
  console.log(`   GET  /api/tests/:id`);
  console.log(`   POST /api/tests`);
  console.log(`   PUT  /api/tests/:id`);
  console.log(`   DELETE /api/tests/:id`);
});

module.exports = app;
