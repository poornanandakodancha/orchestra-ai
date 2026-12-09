export default function handler(req, res) {
  const serverKeyConfigured = Boolean(
    (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim()
  );
  res.status(200).json({
    ok: true,
    service: 'OrchestraAI API (Vercel Serverless)',
    model: 'gemini-2.5-flash',
    serverKeyConfigured,
    timestamp: new Date().toISOString(),
  });
}
