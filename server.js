const express = require('express');
const path = require('path');
const dns = require('dns').promises;
const {
  validateLinkedInUrl,
  isPublicIpAddress,
  formatSlugToName,
  parseLinkedInHtml
} = require('./jobready-utils');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '32kb' }));

async function assertPublicHost(hostname) {
  const records = await dns.lookup(hostname, { all: true });
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('Could not resolve host');
  }
  for (const rec of records) {
    if (!isPublicIpAddress(rec.address)) {
      throw new Error('Blocked non-public address');
    }
  }
}

async function readBoundedText(response, maxBytes) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    const txt = await response.text();
    return txt.slice(0, maxBytes);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let received = 0;
  let out = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxBytes) {
        out += decoder.decode(value.slice(0, value.byteLength - (received - maxBytes)), { stream: false });
        try { await reader.cancel(); } catch (_) {}
        break;
      }
      out += decoder.decode(value, { stream: true });
    }
  } finally {
    try { reader.releaseLock(); } catch (_) {}
  }
  return out;
}

app.post('/api/linkedin-import', async (req, res) => {
  const rawUrl = req.body && typeof req.body.url === 'string' ? req.body.url : '';
  const check = validateLinkedInUrl(rawUrl);
  if (!check.valid) {
    return res.status(400).json({ ok: false, error: check.error });
  }

  const slug = check.slug;
  const suggestedName = formatSlugToName(slug);
  let targetUrl = check.normalizedUrl;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    let response = null;
    for (let hop = 0; hop < 3; hop++) {
      const parsedHop = new URL(targetUrl);
      await assertPublicHost(parsedHop.hostname);

      response = await fetch(targetUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });

      if (response.status >= 300 && response.status < 400) {
        const loc = response.headers.get('location');
        if (!loc) break;
        const resolved = new URL(loc, targetUrl).toString();
        if (/\/authwall|\/uas\/login|\/login|\/checkpoint/i.test(resolved)) {
          return res.json({
            ok: false,
            blocked: true,
            slug,
            suggestedName,
            url: check.normalizedUrl
          });
        }
        const hopCheck = validateLinkedInUrl(resolved);
        if (!hopCheck.valid) {
          return res.json({
            ok: false,
            blocked: true,
            slug,
            suggestedName,
            url: check.normalizedUrl
          });
        }
        targetUrl = hopCheck.normalizedUrl;
        continue;
      }
      break;
    }

    if (!response) {
      return res.status(502).json({ ok: false, error: 'Unable to reach LinkedIn right now.' });
    }

    if (response.status === 999 || response.status === 401 || response.status === 403 || response.status === 429) {
      return res.json({
        ok: false,
        blocked: true,
        slug,
        suggestedName,
        url: check.normalizedUrl
      });
    }

    if (response.status === 404) {
      return res.status(404).json({
        ok: false,
        error: 'Profile not found on LinkedIn. Check the profile URL and try again.'
      });
    }

    const html = await readBoundedText(response, 512 * 1024);
    const parsed = parseLinkedInHtml(html, slug);

    if (!parsed.found || parsed.authwall) {
      return res.json({
        ok: false,
        blocked: true,
        slug,
        suggestedName,
        url: check.normalizedUrl
      });
    }

    return res.json({
      ok: true,
      url: check.normalizedUrl,
      slug,
      data: parsed.profile
    });
  } catch (err) {
    const isTimeout = err && err.name === 'AbortError';
    return res.status(isTimeout ? 504 : 502).json({
      ok: false,
      blocked: false,
      slug,
      suggestedName,
      error: isTimeout
        ? 'LinkedIn took too long to respond. You can paste profile text below instead.'
        : 'Could not connect to LinkedIn. Check internet connection or paste profile text below.'
    });
  } finally {
    clearTimeout(timer);
  }
});

const staticOpts = {
  dotfiles: 'allow',
  setHeaders(res, filePath) {
    if (filePath.endsWith('sw.js')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
    if (filePath.endsWith('assetlinks.json')) {
      res.setHeader('Content-Type', 'application/json');
    }
  }
};

app.use(express.static(path.join(__dirname, 'public'), staticOpts));
app.use(express.static(path.join(__dirname), staticOpts));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`JobReady server listening on http://${HOST}:${PORT}`);
});

