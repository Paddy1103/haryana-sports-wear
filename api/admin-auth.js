import { getExpectedAdminPin, readJsonBody } from './_supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { pin } = await readJsonBody(req);
    const expectedPin = String(getExpectedAdminPin()).trim();

    if (String(pin || '').trim() !== expectedPin) {
      return res.status(401).json({ ok: false, error: 'Incorrect Admin Security PIN.' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message || 'Invalid request' });
  }
}
