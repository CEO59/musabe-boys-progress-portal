import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/http.ts';

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin');
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(origin) });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, origin);

  const { username, password } = await request.json().catch(() => ({}));
  if (typeof username !== 'string' || typeof password !== 'string' || username.length > 120 || password.length > 256) {
    return json({ error: 'Enter a valid username and password.' }, 400, origin);
  }

  const url = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: profile } = await admin.from('portal_profiles').select('email,active').eq('username', username.trim().toLowerCase()).maybeSingle();
  if (!profile?.active) return json({ error: 'Username or password is incorrect.' }, 401, origin);

  const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await auth.auth.signInWithPassword({ email: profile.email, password });
  if (error || !data.session) return json({ error: 'Username or password is incorrect.' }, 401, origin);
  return json({ session: data.session, user: data.user }, 200, origin);
});
