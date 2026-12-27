import { createClient } from 'npm:@supabase/supabase-js@2';
import { bearer, corsHeaders, json } from '../_shared/http.ts';

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin');
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(origin) });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, origin);

  const token = bearer(request);
  const url = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: callerData, error: callerError } = await admin.auth.getUser(token);
  if (callerError || !callerData.user) return json({ error: 'Sign in is required.' }, 401, origin);
  const { data: caller } = await admin.from('portal_profiles').select('role,active').eq('id', callerData.user.id).maybeSingle();
  if (caller?.role !== 'admin' || !caller.active) return json({ error: 'Administrator access is required.' }, 403, origin);

  const input = await request.json().catch(() => ({}));
  const username = String(input.username || '').trim().toLowerCase();
  const email = String(input.email || '').trim().toLowerCase();
  const displayName = String(input.displayName || '').trim();
  const role = String(input.role || 'parent');
  let redirectTo: URL;
  try {
    redirectTo = new URL(String(input.redirectTo || ''));
  } catch {
    return json({ error: 'The invitation return address is invalid.' }, 400, origin);
  }
  const studentIds = Array.isArray(input.studentIds) ? input.studentIds.map(String).filter(Boolean).slice(0, 10) : (input.studentId ? [String(input.studentId)] : []);
  const classNames = Array.isArray(input.classNames) ? input.classNames.map(String).slice(0, 40) : [];
  if (!/^[a-zA-Z0-9._-]{3,50}$/.test(username) || !email.includes('@') || !displayName || !['admin', 'teacher', 'parent'].includes(role)) {
    return json({ error: 'Provide a valid username, email, name, and role.' }, 400, origin);
  }
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN');
  if (!origin || redirectTo.origin !== origin || (allowedOrigin && origin !== allowedOrigin) || redirectTo.searchParams.get('auth') !== 'set-password') {
    return json({ error: 'The invitation return address must be this portal’s password setup page.' }, 400, origin);
  }
  const { data: duplicate } = await admin.from('portal_profiles').select('id').eq('username', username).maybeSingle();
  if (duplicate) return json({ error: 'That username is already in use.' }, 409, origin);

  const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: redirectTo.toString(),
    data: { username, display_name: displayName, role: 'parent' }
  });
  if (inviteError || !invited.user) return json({ error: inviteError?.message || 'Invitation could not be sent.' }, 400, origin);
  const { error: profileError } = await admin.from('portal_profiles').update({ username, email, display_name: displayName, role, active: true }).eq('id', invited.user.id);
  if (profileError) return json({ error: 'Account was invited but its portal profile could not be completed.' }, 500, origin);
  if (role === 'parent' && studentIds.length) {
    const { error } = await admin.from('guardian_links').upsert(studentIds.map((student_id) => ({ parent_id: invited.user!.id, student_id })), { onConflict: 'student_id,parent_id' });
    if (error) return json({ error: 'Account was created but the student link failed.' }, 500, origin);
  }
  if (role === 'teacher' && classNames.length) {
    const { error } = await admin.from('teacher_classes').insert(classNames.map((class_name) => ({ teacher_id: invited.user!.id, class_name })));
    if (error) return json({ error: 'Account was created but class assignments failed.' }, 500, origin);
  }
  return json({ userId: invited.user.id, username, role, invitationSent: true }, 201, origin);
});
