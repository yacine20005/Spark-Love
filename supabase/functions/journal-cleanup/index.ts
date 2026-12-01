/// <reference lib="deno.ns" />

const url = Deno.env.get('SUPABASE_URL');
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const cronSecret = Deno.env.get('JOURNAL_CLEANUP_SECRET');

if (!url || !key || !cronSecret) throw new Error('Missing journal cleanup configuration');

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
};

async function post(path: string, body: unknown) {
  const response = await fetch(`${url}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} failed (${response.status})`);
  return response.status === 204 ? null : response.json();
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  if (request.headers.get('Authorization') !== `Bearer ${cronSecret}`) return new Response('Forbidden', { status: 403 });

  try {
    const candidates: { path: string }[] = await post('/rest/v1/rpc/journal_cleanup_candidates', {});
    let failed = false;
    for (const { path } of candidates) {
      try {
        const response = await fetch(`${url}/storage/v1/object/journal`, {
          method: 'DELETE',
          headers,
          body: JSON.stringify({ prefixes: [path] }),
        });
        if (!response.ok) throw new Error(`Storage deletion failed (${response.status})`);
        await post('/rest/v1/rpc/journal_cleanup_completed', { p_path: path });
      } catch (error) {
        failed = true;
        console.error('Could not delete a queued journal photo:', error);
        await post('/rest/v1/rpc/journal_cleanup_release', { p_path: path });
      }
    }
    if (failed) throw new Error('Some journal photos could not be deleted');
    return Response.json({ processed: candidates.length });
  } catch (error) {
    console.error('Journal cleanup failed:', error);
    return new Response('Journal cleanup failed', { status: 500 });
  }
});

