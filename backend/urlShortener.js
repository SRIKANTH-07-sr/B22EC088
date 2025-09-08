const express = require('express');
const { Log } = require('../logger/logger');
const app = express();
app.use(express.json());

// In-memory storage
const urls = {};
const stats = {};

// Helper to generate unique shortcode
function generateShortcode() {
  let code;
  do {
    code = Math.random().toString(36).substring(2, 8);
  } while (urls[code]);
  return code;
}

// POST /shorturls - create short URL
app.post('/shorturls', async (req, res) => {
  const { url, validity, shortcode } = req.body;
  if (!url || typeof url !== 'string') {
    await Log('backend', 'error', 'controller', 'Invalid URL input');
    return res.status(400).json({ error: 'Invalid URL' });
  }
  let code = shortcode;
  if (code) {
    if (!/^[a-zA-Z0-9]{4,10}$/.test(code) || urls[code]) {
      await Log('backend', 'error', 'controller', 'Shortcode invalid or taken');
      return res.status(400).json({ error: 'Shortcode invalid or taken' });
    }
  } else {
    code = generateShortcode();
  }
  const minutes = Number.isInteger(validity) ? validity : 30;
  const now = new Date();
  const expiry = new Date(now.getTime() + minutes * 60000);
  urls[code] = { url, expiry, created: now };
  stats[code] = { clicks: 0, details: [] };
  await Log('backend', 'info', 'controller', `Short URL created: ${code}`);
  res.status(201).json({
    shortLink: `${req.protocol}://${req.get('host')}/${code}`,
    expiry: expiry.toISOString()
  });
});

// GET /shorturls/:shortcode - get stats
app.get('/shorturls/:shortcode', async (req, res) => {
  const code = req.params.shortcode;
  if (!urls[code]) {
    await Log('backend', 'error', 'controller', 'Shortcode not found');
    return res.status(404).json({ error: 'Shortcode not found' });
  }
  const urlData = urls[code];
  const statData = stats[code];
  await Log('backend', 'info', 'controller', `Stats retrieved for: ${code}`);
  res.json({
    clicks: statData.clicks,
    url: urlData.url,
    created: urlData.created,
    expiry: urlData.expiry,
    details: statData.details
  });
});

// Redirect short link to original URL
app.get('/:shortcode', async (req, res) => {
  const code = req.params.shortcode;
  const urlData = urls[code];
  if (!urlData) {
    await Log('backend', 'error', 'route', 'Shortcode not found for redirect');
    return res.status(404).json({ error: 'Shortcode not found' });
  }
  if (new Date() > urlData.expiry) {
    await Log('backend', 'warn', 'route', 'Shortcode expired');
    return res.status(410).json({ error: 'Shortcode expired' });
  }
  // Track click
  stats[code].clicks++;
  stats[code].details.push({
    time: new Date(),
    referrer: req.get('referer') || '',
    ip: req.ip
  });
  await Log('backend', 'info', 'route', `Redirected: ${code}`);
  res.redirect(urlData.url);
});

// Error handler
app.use(async (err, req, res, next) => {
  await Log('backend', 'error', 'handler', err.message);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(3000, () => {
  Log('backend', 'info', 'service', 'URL Shortener running on port 3000');
});
