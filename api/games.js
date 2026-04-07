// Vercel Serverless Function — GameMonetize Feed Proxy
module.exports = async function handler(req, res) {
  const page     = req.query.page     || 1;
  const num      = req.query.num      || 50;
  const category = req.query.category || '';
  const name     = req.query.name     || '';

  let feedUrl = `https://gamemonetize.com/feed.php?format=1&num=${num}&page=${page}`;
  if (category) feedUrl += `&category=${encodeURIComponent(category)}`;
  if (name)     feedUrl += `&name=${encodeURIComponent(name)}`;

  try {
    const upstream = await fetch(feedUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 ToolBoxProMax/1.0' }
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Feed unavailable', status: upstream.status });
    }

    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return res.status(502).json({ error: 'Invalid JSON from feed', raw: text.slice(0, 200) });
    }

    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Fetch failed', message: String(err) });
  }
};
