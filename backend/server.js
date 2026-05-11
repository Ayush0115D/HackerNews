const path = require('path');
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const scrapeTopStories = require('./scraper/scraper');
const authRoutes = require('./routes/auth');
const storyRoutes = require('./routes/stories');
const app = express();

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// Serve frontend build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
}

// ✅ ROUTES - NO /api PREFIX
app.use('/auth', authRoutes);           // /auth/login, /auth/register
app.use('/stories', storyRoutes);       // /stories, /stories/bookmarks, etc.

app.post('/scrape', async (req, res) => {
  try {
    const stories = await scrapeTopStories();
    res.json({ message: 'Scraping completed', count: stories.length });
  } catch (error) {
    res.status(500).json({ message: 'Scraping failed', error: error.message });
  }
});

// Catch-all for SPA client-side routing
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
  scrapeTopStories().catch((err) => {
    console.error('Initial scrape failed:', err.message);
  });
});