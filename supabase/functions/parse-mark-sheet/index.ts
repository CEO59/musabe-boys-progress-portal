import { createClient } from 'npm:@supabase/supabase-js@2';
import { bearer, corsHeaders, json } from '../_shared/http.ts';

const responseSchema = {
  type: 'object', additionalProperties: false, required: ['rows'], properties: {
    rows: { type: 'array', items: { type: 'object', additionalProperties: false,
      required: ['studentId', 'score', 'confidence', 'note'], properties: {
        studentId: { type: 'string' }, score: { type: 'number' }, confidence: { type: 'number' }, note: { type: 'string' }
      }
    } }
  }
};

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin');
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(origin) });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, origin);
  const token = bearer(request);
  const url = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const db = createClient(url, anonKey, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
  const { data: authData, error: authError } = await db.auth.getUser(token);
  if (authError || !authData.user) return json({ error: 'Sign in is required.' }, 401, origin);
  const { data: profile } = await db.from('portal_profiles').select('role,active').eq('id', authData.user.id).maybeSingle();
  if (!profile?.active || !['teacher', 'admin'].includes(profile.role)) return json({ error: 'Teacher or administrator access is required.' }, 403, origin);

  const input = await request.json().catch(() => ({}));
  const image = String(input.imageDataUrl || '');
  const allowed = Array.isArray(input.studentIds) ? input.studentIds.map(String).slice(0, 1000) : [];
  const maximum = Number(input.maxScore);
  if (!/^data:image\/(png|jpeg|webp);base64,/i.test(image) || image.length > 11_500_000 || !allowed.length || !Number.isFinite(maximum) || maximum <= 0) {
    return json({ error: 'Choose a clear PNG, JPEG, or WebP mark sheet and valid assessment details.' }, 400, origin);
  }
  const { data: studentRows, error: accessError } = await db.from('students').select('id').in('id', allowed);
  if (accessError || !studentRows?.length) return json({ error: 'No accessible student IDs were supplied.' }, 403, origin);
  const accessible = new Set(studentRows.map((row) => row.id));
  const apiKey = Deno.env.get('OPENAI_API_KEY');
  const model = Deno.env.get('OPENAI_MODEL');
  if (!apiKey || !model) return json({ error: 'School AI processing has not been configured.' }, 503, origin);

  const prompt = `Read this teacher mark sheet. Return one row for each visible score. The stable student ID is the only identity key; do not guess an ID or score. If a score or ID is unclear, return confidence below 0.75 and explain the uncertainty in note. Scores must be numeric. Subject: ${String(input.subject || '').slice(0, 80)}. Assessment: ${String(input.assessment || '').slice(0, 100)}. Maximum score: ${maximum}. Valid student IDs: ${[...accessible].join(', ')}. Never create a score that is not legible in the image.`;
  const apiResponse = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      input: [{ role: 'user', content: [{ type: 'input_text', text: prompt }, { type: 'input_image', image_url: image }] }],
      text: { format: { type: 'json_schema', name: 'mark_sheet_rows', strict: true, schema: responseSchema } }
    })
  });
  const result = await apiResponse.json().catch(() => ({}));
  if (!apiResponse.ok) return json({ error: 'Mark-sheet reading is unavailable. Please try again or use the CSV import.' }, 502, origin);
  const outputText = result.output?.flatMap((item: { content?: { type: string; text?: string }[] }) => item.content || []).find((part: { type: string }) => part.type === 'output_text')?.text;
  if (!outputText) return json({ error: 'The image could not be read as a mark sheet.' }, 422, origin);
  let parsed: { rows: { studentId: string; score: number; confidence: number; note: string }[] };
  try { parsed = JSON.parse(outputText); } catch { return json({ error: 'The extraction response was incomplete. Please try again.' }, 502, origin); }
  const rows = (parsed.rows || []).map((row) => ({
    studentId: String(row.studentId || ''),
    score: Number(row.score),
    confidence: Math.min(1, Math.max(0, Number(row.confidence))),
    note: String(row.note || ''),
    validStudent: accessible.has(String(row.studentId || '')),
    validScore: Number.isFinite(Number(row.score)) && Number(row.score) >= 0 && Number(row.score) <= maximum
  }));
  return json({ rows, requiresTeacherReview: true }, 200, origin);
});
