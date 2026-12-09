import { GoogleGenAI } from '@google/genai';
import { generateStructuredJson } from '../shared/agentConfig.js';

function resolveServerApiKey(req) {
  const headerKey = req.headers['x-gemini-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  return (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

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

    return res.status(200).json({ ok: true, step, modelUsed, data });
  } catch (error) {
    console.error('[/api/agent] Error:', error);
    const status = error?.status || 500;
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: error?.message || 'Agent orchestration step failed',
    });
  }
}
