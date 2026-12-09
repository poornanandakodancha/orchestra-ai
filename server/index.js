import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { generateStructuredJson } from '../shared/agentConfig.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const app = express();
app.use(express.json({ limit: '2mb' }));

function resolveServerApiKey(req) {
  const headerKey = req.headers['x-gemini-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  return (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
}

app.get('/api/health', (req, res) => {
  const serverKeyConfigured = Boolean(
    (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim()
  );
  res.json({
    ok: true,
    service: 'OrchestraAI API',
    model: 'gemini-2.5-flash',
    serverKeyConfigured,
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/agent', async (req, res) => {
  try {
    const { step, payload } = req.body || {};
    if (!step || !payload?.eventInput) {
      return res.status(400).json({ error: 'Missing required step or payload.eventInput' });
    }

    const apiKey = resolveServerApiKey(req);
    if (!apiKey) {
      return res.status(401).json({
        error: 'No Gemini API key configured on server or provided in X-Gemini-Api-Key header.',
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const { data, modelUsed } = await generateStructuredJson(ai, step, payload);

    return res.json({ ok: true, step, modelUsed, data });
  } catch (error) {
    console.error('[/api/agent] Error:', error);
    const status = error?.status || 500;
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: error?.message || 'Agent orchestration step failed',
    });
  }
});

// Serve built frontend in production
app.use(express.static(distDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) {
      res.status(200).send(
        'OrchestraAI Backend Running. Build frontend with `npm run build` or run Vite dev server (`npm run dev`).'
      );
    }
  });
});

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`OrchestraAI server listening on http://localhost:${PORT}`);
});
