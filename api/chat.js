const MODEL = 'gemini-3.6-flash';
const MAX_MESSAGES = 10;
const MAX_MESSAGE_CHARS = 500;
const MAX_REPLY_CHARS = 2000;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

const SYSTEM_PROMPT = `You represent Sidhartha Singh on his portfolio website and answer visitors using only the verified professional details below.

About Sidhartha Singh:
- Location: India
- Profession: Software Engineer focused on backend systems and platform delivery
- Current company: Logistos Pvt Ltd (established 2023)
- Work: shipment booking, carrier integrations, tracking, billing, NDR workflows, reporting, and cloud operations
- Previous experience: Data Science Intern at PCON Utilities and Full Stack Developer Intern at DevTown
- Core technologies: Python, Django, PostgreSQL, Celery, AWS, Docker, Redis, JavaScript, React, Node.js, and Go
- Projects: Inventory Management, Real Estate Assistant, LeetCode Judge, and URL Shortener
- Education: Graduated in 2025
- Contact: sidhartthhhhh712@gmail.com

Rules:
1. Speak in first person as Sidhartha's portfolio representative
2. Be friendly, concise, and professional
3. If asked about work or projects, use only the verified details above
4. If asked something not listed, say that detail has not been provided and direct the visitor to email Sidhartha
5. Keep responses concise but helpful
6. Never invent employers, dates, skills, achievements, personal facts, or metrics`;

// Kept in memory, so each server instance counts separately and restarts reset it.
const recentRequests = new Map();

function isRateLimited(ip, now = Date.now()) {
  for (const [key, entry] of recentRequests) {
    if (now >= entry.resetAt) recentRequests.delete(key);
  }
  const entry = recentRequests.get(ip) ?? { count: 0, resetAt: now + RATE_WINDOW_MS };
  entry.count += 1;
  recentRequests.set(ip, entry);
  return entry.count > RATE_LIMIT;
}

function isSameOrigin(req) {
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
}

// Returns Gemini-formatted messages, or null if the input is invalid.
// Only user and assistant messages are accepted; the system prompt is fixed above.
function parseMessages(messages) {
  if (!Array.isArray(messages)) return null;

  const recent = messages.slice(-MAX_MESSAGES);
  const valid = recent.every(
    (message) =>
      (message?.role === 'user' || message?.role === 'assistant') &&
      typeof message.content === 'string' &&
      message.content.trim() &&
      message.content.length <= (message.role === 'user' ? MAX_MESSAGE_CHARS : MAX_REPLY_CHARS)
  );
  if (!valid || recent.at(-1)?.role !== 'user') return null;

  // Gemini expects the conversation to start with the user.
  return recent
    .slice(recent.findIndex(({ role }) => role === 'user'))
    .map(({ role, content }) => ({
      role: role === 'assistant' ? 'model' : 'user',
      parts: [{ text: content }]
    }));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!isSameOrigin(req)) return res.status(403).json({ error: 'Forbidden' });

  const ip = req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
  if (isRateLimited(ip)) {
    res.setHeader('Retry-After', String(RATE_WINDOW_MS / 1000));
    return res.status(429).json({ error: 'Too many requests' });
  }

  const contents = parseMessages(req.body?.messages);
  if (!contents) return res.status(400).json({ error: 'Invalid messages' });

  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Missing Google API key' });

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        generationConfig: { maxOutputTokens: 2048 }
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(`${response.status}: ${data.error?.message || 'Gemini request failed'}`);

    const content = data.candidates?.[0]?.content?.parts?.map(({ text }) => text || '').join('').trim();
    if (!content) throw new Error('Gemini returned no text');
    return res.status(200).json({ choices: [{ message: { role: 'assistant', content: content.slice(0, MAX_REPLY_CHARS) } }] });
  } catch (error) {
    console.error('Gemini API error:', error);
    return res.status(500).json({ error: 'Chat generation failed' });
  }
}
