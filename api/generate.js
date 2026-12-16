export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured' });
    }

    const { userPrompt, isAppendOnly, selectedBoard, selectedClass } = req.body || {};
    if (!userPrompt || typeof userPrompt !== 'string') {
        return res.status(400).json({ error: 'Missing userPrompt' });
    }

    const systemPrompt = isAppendOnly
        ? `You are an expert school teacher creating exam questions for an A4 question paper. Return ONLY valid JSON matching this schema:
{
  "items": [
    { "type": "section", "title": "SECTION TITLE", "subtitle": "Optional instruction" },
    { "type": "question", "text": "Question text (keep original language/Malayalam if requested)", "marks": 1, "options": ["Option A", "Option B", "Option C", "Option D"] }
  ]
}
For non-MCQ questions, set "options": []. Do not include markdown fences.`
        : `You are an expert school teacher creating a complete, print-ready A4 exam question paper. Match the requested language (e.g., Malayalam, English, or bilingual). Return ONLY valid JSON matching this exact schema:
{
  "examTitle": "EXAMINATION TITLE - 2026",
  "className": "Class IX",
  "subject": "Subject Name",
  "duration": "1½ Hours",
  "instructions": "1. First 15 minutes is cool-off time.\n2. Answer all questions.",
  "items": [
    { "type": "section", "title": "SECTION A - Objective Questions", "subtitle": "Each carries 1 mark." },
    { "type": "question", "text": "Question text here", "marks": 1, "options": ["Opt A", "Opt B", "Opt C", "Opt D"] },
    { "type": "section", "title": "SECTION B - Short Answer Questions", "subtitle": "Each carries 2 marks." },
    { "type": "question", "text": "Short answer question text", "marks": 2, "options": [] }
  ]
}
For non-MCQ questions, set "options": []. Generate well-structured, realistic academic questions matching the requested marks and topic.`;

    const combinedPrompt = `Curriculum/Exam Board: ${selectedBoard || 'Kerala SCERT'}.${selectedClass ? ` Target Class/Level: ${selectedClass}.` : ''} ${userPrompt}`;
    const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3-flash-preview', 'gemini-3.5-flash', 'gemini-2.5-flash'];

    let lastError = 'All Gemini models are currently busy.';

    for (const modelName of modelsToTry) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;

        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                const upstream = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        systemInstruction: { parts: [{ text: systemPrompt }] },
                        contents: [{ role: 'user', parts: [{ text: combinedPrompt }] }],
                        generationConfig: {
                            temperature: 0.5,
                            responseMimeType: 'application/json'
                        }
                    })
                });

                if (!upstream.ok) {
                    const errData = await upstream.json().catch(() => ({}));
                    lastError = errData?.error?.message || `HTTP ${upstream.status}`;
                    const isTransient = upstream.status === 503 || upstream.status === 429 || /high demand|overloaded|unavailable/i.test(lastError);
                    const isNotFound = upstream.status === 404 || /no longer available|not found/i.test(lastError);

                    if (isNotFound) break;
                    if (isTransient && attempt === 0) {
                        await new Promise((r) => setTimeout(r, 900));
                        continue;
                    }
                    if (isTransient) break;
                    return res.status(upstream.status).json({ error: lastError });
                }

                const data = await upstream.json();
                const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
                const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
                const parsed = JSON.parse(cleaned);
                return res.status(200).json(parsed);
            } catch (err) {
                lastError = err?.message || 'Request failed';
            }
        }
    }

    return res.status(503).json({ error: lastError });
}
