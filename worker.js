// ToolBox Pro Max — Maxi AI Worker
// Deploy this on Cloudflare Workers to proxy Gemma AI requests
// Model: @cf/google/gemma-4-26b-a4b-it (updated from gemma-3-12b)

export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method === 'GET') {
      return new Response(JSON.stringify({ status: 'Maxi AI Worker is running! ✅', model: '@cf/google/gemma-4-26b-a4b-it' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    try {
      const body = await request.json();

      const response = await fetch(
        'https://api.cloudflare.com/client/v4/accounts/37b1006f35f1436c96e2361ea92ed6f8/ai/run/@cf/google/gemma-4-26b-a4b-it',
        {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer cfut_HksCI6Q2xsye7sZYR0zfGaRc0DhNgSONyrDW2gZO744ea346',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        }
      );

      if (!response.ok) {
        // Fallback to gemma-3-12b if gemma-4 fails
        const fallback = await fetch(
          'https://api.cloudflare.com/client/v4/accounts/37b1006f35f1436c96e2361ea92ed6f8/ai/run/@cf/google/gemma-3-12b-it',
          {
            method: 'POST',
            headers: {
              'Authorization': 'Bearer cfut_HksCI6Q2xsye7sZYR0zfGaRc0DhNgSONyrDW2gZO744ea346',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
          }
        );
        const data = await fallback.json();
        return new Response(JSON.stringify(data), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const data = await response.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
