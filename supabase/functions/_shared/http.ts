export const corsHeaders = (origin: string | null) => ({
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') || origin || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin'
});

export function json(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json; charset=utf-8' }
  });
}

export function bearer(request: Request) {
  return request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') || '';
}
