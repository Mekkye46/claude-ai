// Vercel Serverless Function — GameMonetize Feed Proxy
// Proxies the GameMonetize XML/JSON feed to avoid CORS issues on the frontend

export default async function handler(req, res) {
  const { page = 1, num = 50, category = '', name = '' } = req.query;

  // Build GameMonetize feed URL (format=1 = JSON)
  let feedUrl = `https://gamemonetize.com/feed.php?format=1&num=${num}&page=${page}`;
  if (category) feedUrl += `&category=${encodeURIComponent(category)}`;
  if (name)     feedUrl += `&name=${encodeURIComponent(name)}`;

  try {
    const upstream = await fetch(feedUrl, {
      headers: { 'User-Agent': 'ToolBoxProMax/1.0' }
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Feed unavailable', status: upstream.status });
    }

    const data = await upstream.json();

    // Cache 30 min on CDN, serve stale for 1h
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch games', message: String(err) });
  }
}
