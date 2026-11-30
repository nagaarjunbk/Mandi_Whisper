const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const DIST_ROOT = path.join(__dirname, 'dist');
const PUBLIC_ROOT = path.join(__dirname, 'public');
const STATIC_ROOT = fs.existsSync(DIST_ROOT) ? DIST_ROOT : PUBLIC_ROOT;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function handleTranscribe(req, res) {
  const apiKey = process.env.WHISPER_API_KEY;
  if (!apiKey) {
    return sendJson(res, 501, {
      error: 'WHISPER_API_KEY not configured; using browser speech recognition.'
    });
  }

  try {
    const body = await readJsonBody(req);
    if (!body || !body.audioBase64) {
      return sendJson(res, 400, { error: 'Missing audioBase64 payload.' });
    }

    const audioBuffer = Buffer.from(body.audioBase64, 'base64');
    const mimeType = body.mimeType || 'audio/webm';
    const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('wav') ? 'wav' : 'webm';

    const form = new FormData();
    form.append('file', new Blob([audioBuffer], { type: mimeType }), `speech.${ext}`);
    form.append('model', process.env.WHISPER_MODEL || 'whisper-1');
    if (body.language) {
      form.append('language', String(body.language).slice(0, 2));
    }

    const endpoint =
      process.env.WHISPER_API_URL || 'https://api.openai.com/v1/audio/transcriptions';
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return sendJson(res, upstream.status, {
        error: data?.error?.message || 'Upstream transcription failed.'
      });
    }
    return sendJson(res, 200, { text: data.text || '' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Transcription failed.' });
  }
}

function serveStatic(req, res) {
  let reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';

  let filePath = path.join(STATIC_ROOT, reqPath);
  if (!filePath.startsWith(STATIC_ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      const fallback = path.join(STATIC_ROOT, 'index.html');
      fs.readFile(fallback, (fallbackErr, indexContent) => {
        if (fallbackErr) {
          res.writeHead(404);
          return res.end('Not found');
        }
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store'
        });
        return res.end(indexContent);
      });
      return;
    }

    const ext = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      whisperConfigured: Boolean(process.env.WHISPER_API_KEY)
    });
  }

  if (req.method === 'POST' && urlPath === '/api/transcribe') {
    return void handleTranscribe(req, res);
  }

  serveStatic(req, res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mandi Whisper running on port ${PORT}`);
});
