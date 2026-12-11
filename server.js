const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const scrapers = require('./scrapers');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const LIBRARY_FILE = path.join(DATA_DIR, 'library.json');

// Ensure data folder and library file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(LIBRARY_FILE)) {
  fs.writeFileSync(LIBRARY_FILE, JSON.stringify([], null, 2), 'utf-8');
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Image proxy to avoid CORS and hotlink referrer blocking
app.get('/api/proxy-image', async (req, res) => {
  const imageUrl = req.query.url;
  if (!imageUrl) {
    return res.status(400).send('Missing url parameter');
  }

  // If local / data uri or unsplash, redirect directly
  if (imageUrl.includes('unsplash.com') || imageUrl.startsWith('data:')) {
    return res.redirect(imageUrl);
  }

  try {
    const origin = new URL(imageUrl).origin;
    const response = await axios({
      method: 'GET',
      url: imageUrl,
      responseType: 'stream',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': origin
      },
      timeout: 8000
    });

    res.set('Content-Type', response.headers['content-type'] || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    response.data.pipe(res);
  } catch (error) {
    // If image fails to load, send a default fallback svg cover
    const fallbackSvg = `
      <svg width="200" height="300" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1e293b"/>
        <text x="50%" y="45%" font-family="system-ui, sans-serif" font-size="32" fill="#94a3b8" dominant-baseline="middle" text-anchor="middle">📖</text>
        <text x="50%" y="60%" font-family="system-ui, sans-serif" font-size="14" fill="#94a3b8" dominant-baseline="middle" text-anchor="middle">Cover Image</text>
      </svg>
    `.trim();
    res.set('Content-Type', 'image/svg+xml');
    res.send(fallbackSvg);
  }
});

// API: Get featured & trending novels
app.get('/api/featured', (req, res) => {
  res.json({
    success: true,
    data: scrapers.getFeaturedNovels()
  });
});

// API: Search novels across 3 sources
app.get('/api/search', async (req, res) => {
  const query = req.query.q || '';
  const source = req.query.source || 'all';

  try {
    const results = await scrapers.searchAll(query, source);
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('Search API error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API: Get full novel details & chapters list
app.get('/api/novel', async (req, res) => {
  const novelUrl = req.query.url;
  const source = req.query.source;

  if (!novelUrl) {
    return res.status(400).json({ success: false, message: 'Missing novel url parameter' });
  }

  try {
    const details = await scrapers.getNovelDetails(source, novelUrl);
    res.json({
      success: true,
      data: details
    });
  } catch (error) {
    console.error('Novel details API error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API: Get chapter content for reading mode
app.get('/api/chapter', async (req, res) => {
  const chapterUrl = req.query.url;
  const source = req.query.source;

  if (!chapterUrl) {
    return res.status(400).json({ success: false, message: 'Missing chapter url parameter' });
  }

  try {
    const content = await scrapers.getChapterContent(source, chapterUrl);
    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('Chapter content API error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API: Get tracked library
app.get('/api/tracker', (req, res) => {
  try {
    const data = fs.readFileSync(LIBRARY_FILE, 'utf-8');
    res.json({
      success: true,
      data: JSON.parse(data || '[]')
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// API: Add or update novel in tracked library
app.post('/api/tracker', (req, res) => {
  const item = req.body;
  if (!item || !item.url) {
    return res.status(400).json({ success: false, message: 'Invalid tracker payload' });
  }

  try {
    const raw = fs.readFileSync(LIBRARY_FILE, 'utf-8');
    let library = JSON.parse(raw || '[]');
    const existingIndex = library.findIndex(n => n.url === item.url);

    const now = new Date().toISOString();
    if (existingIndex >= 0) {
      library[existingIndex] = {
        ...library[existingIndex],
        ...item,
        updatedAt: now
      };
    } else {
      library.push({
        ...item,
        status: item.status || 'reading',
        currentChapter: item.currentChapter || 1,
        totalChapters: item.totalChapters || 1,
        rating: item.rating || 0,
        notes: item.notes || '',
        createdAt: now,
        updatedAt: now
      });
    }

    fs.writeFileSync(LIBRARY_FILE, JSON.stringify(library, null, 2), 'utf-8');
    res.json({ success: true, data: library });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// API: Remove novel from library
app.post('/api/tracker/remove', (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, message: 'Missing url' });
  }

  try {
    const raw = fs.readFileSync(LIBRARY_FILE, 'utf-8');
    let library = JSON.parse(raw || '[]');
    library = library.filter(n => n.url !== url);
    fs.writeFileSync(LIBRARY_FILE, JSON.stringify(library, null, 2), 'utf-8');
    res.json({ success: true, data: library });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(` 📖 Novel Reader & Tracker is running!`);
  console.log(` 🌐 Open in browser: http://localhost:${PORT}`);
  console.log(`===============================================`);
});
