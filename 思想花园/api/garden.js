// api/garden.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT');
  const { method } = req;

  if (method === 'GET') {
    let garden = await process.env.KV.get('public_garden');
    garden = garden ? JSON.parse(garden) : [];
    return res.status(200).json(garden);
  }

  if (method === 'POST') {
    const { core, type } = req.body;
    if (!core || core.trim().length < 2 || core.trim().length > 50) {
      return res.status(400).json({ error: '内容长度不符合要求' });
    }
    let garden = await process.env.KV.get('public_garden');
    garden = garden ? JSON.parse(garden) : [];
    const newThought = { id: Date.now(), core: core.trim(), type, likes: 0, timestamp: Date.now() };
    garden.unshift(newThought);
    if (garden.length > 1000) garden = garden.slice(0, 1000);
    await process.env.KV.set('public_garden', JSON.stringify(garden));
    return res.status(200).json(newThought);
  }

  if (method === 'PUT') {
    const { id } = req.body;
    let garden = await process.env.KV.get('public_garden');
    garden = garden ? JSON.parse(garden) : [];
    const thought = garden.find(t => t.id === id);
    if (thought) thought.likes += 1;
    await process.env.KV.set('public_garden', JSON.stringify(garden));
    return res.status(200).json({ success: true });
  }
  res.status(405).json({ error: '不支持的请求方法' });
}
