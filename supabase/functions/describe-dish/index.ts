// DeinDish: erkennt das Gericht auf einem Foto mit Google Gemini und speichert ein Rezept am Post.
// Benötigtes Secret in Supabase: GEMINI_API_KEY. Optional: GEMINI_MODEL (Standard: gemini-flash-latest).
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const bilingual = { type: 'object', properties: { de: { type: 'string' }, en: { type: 'string' } }, required: ['de', 'en'] };
const bilingualList = {
  type: 'object',
  properties: { de: { type: 'array', items: { type: 'string' } }, en: { type: 'array', items: { type: 'string' } } },
  required: ['de', 'en']
};

const schema = {
  type: 'object',
  properties: {
    is_food: { type: 'boolean' },
    dish: bilingual,
    description: bilingual,
    time: { type: 'integer' },
    servings: { type: 'integer' },
    difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
    nutrition: {
      type: 'object',
      properties: { kcal: { type: 'integer' }, protein: { type: 'integer' }, carbs: { type: 'integer' }, fat: { type: 'integer' } },
      required: ['kcal', 'protein', 'carbs', 'fat']
    },
    ingredients: bilingualList,
    steps: bilingualList
  },
  required: ['is_food', 'dish', 'description', 'time', 'servings', 'difficulty', 'nutrition', 'ingredients', 'steps']
};

const prompt = `Du bekommst ein Foto von einem Essen, das jemand gekocht oder gegessen hat.
Erkenne das Gericht und schreibe ein alltagstaugliches Rezept, mit dem man es zu Hause nachkochen kann.
Antworte auf Deutsch (de) und Englisch (en).
- dish: kurzer Name des Gerichts
- description: ein bis zwei Sätze, was man sieht und was das Gericht ausmacht
- time: ungefähre Gesamtzeit in Minuten
- servings: Portionen für das Rezept
- difficulty: easy, medium oder hard
- nutrition: geschätzte Nährwerte pro Portion des Rezepts: kcal, protein (g), carbs (Kohlenhydrate, g), fat (g), als ganze Zahlen
- ingredients: 4 bis 12 Zutaten mit Mengen in metrischen Einheiten
- steps: 3 bis 7 kurze, klare Schritte
Falls auf dem Foto kein Essen oder Getränk zu sehen ist, setze is_food auf false und fülle die übrigen Felder mit leeren Werten.
Der Text des Posts lautet: `;

function toBase64(bytes: Uint8Array) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(bin);
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return json({ error: 'GEMINI_API_KEY fehlt' }, 500);
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-flash-latest';

  // Mit dem Login der aufrufenden Person arbeiten: Zugriffsregeln gelten wie in der App.
  const publicKey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '';
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, publicKey, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }
  });

  let postId = '';
  try { postId = (await req.json()).post_id; } catch { /* leer */ }
  if (!postId) return json({ error: 'post_id fehlt' }, 400);

  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: 'nicht angemeldet' }, 401);

  const { data: post } = await sb.from('posts').select('id, author_id, image_path, caption').eq('id', postId).maybeSingle();
  if (!post || post.author_id !== user.id) return json({ error: 'Post nicht gefunden' }, 404);

  const fail = async (msg: string, status = 500) => {
    await sb.from('posts').update({ ai_status: 'error' }).eq('id', postId);
    return json({ error: msg }, status);
  };

  const { data: file, error: dlErr } = await sb.storage.from('photos').download(post.image_path);
  if (dlErr || !file) return fail('Foto nicht gefunden');
  const image = toBase64(new Uint8Array(await file.arrayBuffer()));

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          { inline_data: { mime_type: file.type || 'image/jpeg', data: image } },
          { text: prompt + (post.caption ? `"${post.caption}"` : '(kein Text)') }
        ]
      }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.4 }
    })
  });

  if (!res.ok) return fail(`Gemini: ${res.status} ${(await res.text()).slice(0, 300)}`, 502);
  const out = await res.json();
  const text = out?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
  let ai;
  try { ai = JSON.parse(text); } catch { return fail('Antwort nicht lesbar', 502); }

  if (!ai.is_food) {
    await sb.from('posts').update({ ai_status: 'error', ai: { not_food: true } }).eq('id', postId);
    return json({ ok: true, not_food: true });
  }

  delete ai.is_food;
  const { error: upErr } = await sb.from('posts').update({ ai, ai_status: 'done' }).eq('id', postId);
  if (upErr) return json({ error: upErr.message }, 500);
  return json({ ok: true });
});
