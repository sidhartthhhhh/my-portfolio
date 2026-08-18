export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Missing Google API key' });

  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const systemInstruction = messages.find(({ role }) => role === 'system')?.content;
  const contents = messages
    .filter(({ role, content }) => role !== 'system' && content)
    .map(({ role, content }) => ({ role: role === 'assistant' ? 'model' : 'user', parts: [{ text: content }] }));

  if (!contents.length) return res.status(400).json({ error: 'No messages provided' });

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        ...(systemInstruction && { system_instruction: { parts: [{ text: systemInstruction }] } })
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Gemini request failed');

    const content = data.candidates?.[0]?.content?.parts?.map(({ text }) => text || '').join('').trim();
    if (!content) throw new Error('Gemini returned no text');
    return res.status(200).json({ choices: [{ message: { role: 'assistant', content } }] });
  } catch (error) {
    console.error('Gemini API error:', error);
    return res.status(500).json({ error: 'Chat generation failed' });
  }
}
