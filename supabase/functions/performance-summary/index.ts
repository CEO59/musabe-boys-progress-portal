import { createClient } from 'npm:@supabase/supabase-js@2';
import { bearer, corsHeaders, json } from '../_shared/http.ts';

const summarySchema = {
  type: 'object', additionalProperties: false, required: ['title', 'body', 'evidence'], properties: {
    title: { type: 'string' }, body: { type: 'string' },
    evidence: { type: 'array', items: { type: 'string' } }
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
  const studentId = String(input.studentId || '');
  const { data: student } = await db.from('students').select('id,student_code,class_name').eq('id', studentId).maybeSingle();
  if (!student) return json({ error: 'This student is not in your assigned school scope.' }, 404, origin);
  const [scoreResult, attendanceResult, disciplineResult] = await Promise.all([
    db.from('scores').select('subject,assessment,term,academic_year,score,max_score,recorded_on,feedback').eq('student_id', studentId).order('recorded_on', { ascending: false }).limit(100),
    db.from('attendance').select('recorded_on,status').eq('student_id', studentId).order('recorded_on', { ascending: false }).limit(100),
    db.from('discipline_notes').select('recorded_on,category,level,note,action').eq('student_id', studentId).order('recorded_on', { ascending: false }).limit(50)
  ]);
  if (scoreResult.error || attendanceResult.error || disciplineResult.error) return json({ error: 'Student records could not be read in your role.' }, 403, origin);
  const evidenceInput = {
    studentCode: student.student_code, className: student.class_name,
    marks: scoreResult.data, attendance: attendanceResult.data, discipline: disciplineResult.data
  };
  const apiKey = Deno.env.get('OPENAI_API_KEY');
  const model = Deno.env.get('OPENAI_MODEL');
  if (!apiKey || !model) return json({ error: 'School AI processing has not been configured.' }, 503, origin);
  const apiResponse = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, input: [
      { role: 'system', content: 'Write a short, factual school progress draft for a teacher. Use only the supplied records, distinguish missing data from poor performance, avoid diagnosis or labels, mention evidence dates, and give practical support ideas as suggestions. Never rank or compare students. The draft must be reviewed by a teacher before a parent can see it.' },
      { role: 'user', content: JSON.stringify(evidenceInput) }
    ], text: { format: { type: 'json_schema', name: 'student_progress_draft', strict: true, schema: summarySchema } } })
  });
  const result = await apiResponse.json().catch(() => ({}));
  if (!apiResponse.ok) return json({ error: 'AI trend drafting is unavailable right now.' }, 502, origin);
  const outputText = result.output?.flatMap((item: { content?: { type: string; text?: string }[] }) => item.content || []).find((part: { type: string }) => part.type === 'output_text')?.text;
  if (!outputText) return json({ error: 'AI returned an incomplete draft.' }, 502, origin);
  let draft: { title: string; body: string; evidence: string[] };
  try { draft = JSON.parse(outputText); } catch { return json({ error: 'AI returned an invalid draft.' }, 502, origin); }
  const { data: saved, error: saveError } = await db.from('ai_summaries').insert({
    student_id: studentId, title: draft.title, body: draft.body, evidence: draft.evidence,
    status: 'draft', created_by: authData.user.id
  }).select('id,title,body,evidence,status,created_at').single();
  if (saveError) return json({ error: 'Draft generated but could not be saved for teacher review.' }, 500, origin);
  return json({ draft: saved }, 201, origin);
});
