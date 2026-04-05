import { handleOptions, withCORS } from './utils/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return handleOptions(req);
  }

  try {
    const data = {
      message: `Hello from ${req.url}!`,
    };

    const response = new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    });

    return withCORS(response);
  } catch (error) {
    const response = new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    });
    return withCORS(response);
  }
});
