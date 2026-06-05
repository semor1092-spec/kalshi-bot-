// ============================================================
//  KALSHI BOT — Production Server
//  Sirve el frontend HTML + proxy para Kalshi y Anthropic APIs
//  Deploy: Railway / Render / cualquier VPS con Node.js
// ============================================================

const http   = require('http');
const https  = require('https');
const fs     = require('fs');
const path   = require('path');
const url    = require('url');

const PORT = process.env.PORT || 3001;

// ── helpers ─────────────────────────────────────────────────

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

function proxyRequest(targetHost, targetPath, method, headers, body) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname : targetHost,
      path     : targetPath,
      method,
      headers  : { ...headers, host: targetHost },
    };
    const req = https.request(opts, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({
        status  : res.statusCode,
        headers : res.headers,
        body    : Buffer.concat(chunks),
      }));
    });
    req.on('error', reject);
    if (body && body.length) req.write(body);
    req.end();
  });
}

function setCORS(res) {
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers',
    'Content-Type,Authorization,x-api-key,anthropic-version');
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

// ── servidor ────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
  setCORS(res);

  const parsed   = url.parse(req.url);
  const pathname = parsed.pathname || '/';

  // Pre-flight
  if (req.method === 'OPTIONS') {
    res.writeHead(204); res.end(); return;
  }

  // ── Servir frontend ──────────────────────────────────────
  if (pathname === '/' || pathname === '/index.html') {
    serveFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html; charset=utf-8');
    return;
  }

  // ── Health check ─────────────────────────────────────────
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, proxy: 'kalshi-bot', env: process.env.NODE_ENV || 'production' }));
    return;
  }

  // ── Proxy → Kalshi ───────────────────────────────────────
  if (pathname.startsWith('/kalshi/')) {
    const kalshiPath = pathname.replace('/kalshi', '') + (parsed.search || '');
    const body = await readBody(req);
    const fwdHeaders = { ...req.headers };
    delete fwdHeaders['host'];
    fwdHeaders['content-length'] = body.length.toString();

    try {
      const result = await proxyRequest(
        'trading-api.kalshi.com', kalshiPath, req.method, fwdHeaders, body
      );
      res.writeHead(result.status, {
        'Content-Type': result.headers['content-type'] || 'application/json',
      });
      res.end(result.body);
    } catch (err) {
      console.error('[KALSHI ERR]', err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Kalshi proxy error', detail: err.message }));
    }
    return;
  }

  // ── Proxy → Anthropic ────────────────────────────────────
  if (pathname.startsWith('/anthropic/')) {
    const anthroPath = pathname.replace('/anthropic', '') + (parsed.search || '');
    const body = await readBody(req);
    const fwdHeaders = { ...req.headers };
    delete fwdHeaders['host'];
    fwdHeaders['content-length'] = body.length.toString();
    if (!fwdHeaders['anthropic-version']) {
      fwdHeaders['anthropic-version'] = '2023-06-01';
    }

    try {
      const result = await proxyRequest(
        'api.anthropic.com', anthroPath, req.method, fwdHeaders, body
      );
      res.writeHead(result.status, {
        'Content-Type': result.headers['content-type'] || 'application/json',
      });
      res.end(result.body);
    } catch (err) {
      console.error('[ANTHROPIC ERR]', err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Anthropic proxy error', detail: err.message }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('  ⚡  Kalshi Bot corriendo en puerto ' + PORT);
  console.log('  🌐  Abre tu URL de Railway/Render en el navegador del celular');
  console.log('');
});

server.on('error', (err) => {
  console.error('Server error:', err.message);
  process.exit(1);
});
