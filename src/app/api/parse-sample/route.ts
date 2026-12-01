import { NextResponse } from 'next/server';
import { parseNaturalLanguage } from '@/lib/nlpParser';

const SYSTEM_PROMPT = `Extract freezer sample command into JSON. Return ONLY JSON with keys:
action ("add"|"remove"|"move"), count (number), freezerName, rackName, boxName, slotStart, slotEnd, sampleName, sampleType ("Cell Line"|"Plasmid"|"Antibody"|"Enzyme"|"Other"), passageOrConcentration, owner, notes.
Use null for unknown. For ranges like D1 to D3 set slotStart D1 slotEnd D3. Infer sampleType.`;

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Missing text' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const parsed = parseNaturalLanguage(text);
      return NextResponse.json({ source: 'local', parsed });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nCommand: ${text}` }] }],
          generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
        }),
      }
    );

    if (!response.ok) {
      const parsed = parseNaturalLanguage(text);
      return NextResponse.json({ source: 'local-fallback', parsed, warning: 'Gemini request failed' });
    }

    const data = await response.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    let parsed = null;
    if (typeof raw === 'string') {
      try { parsed = JSON.parse(raw); } catch { parsed = parseNaturalLanguage(text); }
    } else {
      parsed = parseNaturalLanguage(text);
    }
    return NextResponse.json({ source: 'gemini', parsed });
  } catch {
    return NextResponse.json({ error: 'Failed to parse command' }, { status: 500 });
  }
}
