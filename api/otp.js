import crypto from 'node:crypto';
import {
  getSupabaseAdmin,
  getExpectedAdminPin,
  readJsonBody
} from './_supabase.js';

function getSigningSecret() {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.ADMIN_PIN ||
    'hsw-free-otp-secret-2026'
  );
}

function createChallengeToken(phone, role, otpCode, expiresAt) {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${phone}:${role}:${otpCode}:${expiresAt}`)
    .digest('hex');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = await readJsonBody(req);
    const action = body.action || 'send';
    const role = body.role === 'admin' ? 'admin' : 'customer';
    const name = String(body.name || '').trim();
    const adminPin = String(body.adminPin || '').trim();

    if (role === 'admin') {
      const expectedPin = String(getExpectedAdminPin()).trim();
      if (!adminPin || adminPin !== expectedPin) {
        return res.status(401).json({ ok: false, error: 'Incorrect Admin Security PIN.' });
      }
    }

    const supabase = getSupabaseAdmin();

    // Verify Phone.Email SMS OTP token URL securely on the server
    if (action === 'verify-phone-email') {
      const rawUrl = String(body.user_json_url || '').trim();
      let parsedUrl;
      try {
        parsedUrl = new URL(rawUrl);
      } catch {
        return res.status(400).json({ ok: false, error: 'Invalid verification token URL.' });
      }

      if (parsedUrl.protocol !== 'https:' || !['user.phone.email', 'auth.phone.email'].includes(parsedUrl.hostname)) {
        return res.status(400).json({ ok: false, error: 'Untrusted Phone.Email verification URL.' });
      }

      const peRes = await fetch(parsedUrl.toString());
      if (!peRes.ok) {
        return res.status(401).json({ ok: false, error: 'Could not verify Phone.Email OTP response.' });
      }

      const peData = await peRes.json();
      const verifiedPhone = String(peData.user_phone_number || '').replace(/[^0-9]/g, '').slice(-10);
      if (verifiedPhone.length !== 10) {
        return res.status(400).json({ ok: false, error: 'Verified phone number was missing or invalid.' });
      }

      const peName = [peData.user_first_name, peData.user_last_name].filter(Boolean).join(' ').trim();
      const displayName = name || peName || (role === 'admin' ? 'Store Admin' : 'Customer');

      if (supabase) {
        await supabase
          .from('users')
          .upsert([{
            phone: verifiedPhone,
            name: displayName,
            role,
            last_login: new Date().toISOString()
          }], { onConflict: 'phone' })
          .then(() => {})
          .catch(() => {});
      }

      return res.status(200).json({
        ok: true,
        user: {
          phone: verifiedPhone,
          name: displayName,
          role,
          isLoggedIn: true,
          adminPin: role === 'admin' ? adminPin : ''
        }
      });
    }

    const cleanPhone = String(body.phone || '').replace(/[^0-9]/g, '').slice(-10);

    if (cleanPhone.length !== 10) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit mobile number.' });
    }

    if (action === 'send') {
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAtMs = Date.now() + 5 * 60 * 1000; // 5 minutes
      const expiresAtIso = new Date(expiresAtMs).toISOString();
      const challengeToken = createChallengeToken(cleanPhone, role, otpCode, expiresAtMs);

      let storedInDb = false;
      if (supabase) {
        const { error: insertErr } = await supabase
          .from('otp_codes')
          .insert([{
            phone: cleanPhone,
            role,
            otp_code: otpCode,
            expires_at: expiresAtIso,
            used: false
          }]);
        if (!insertErr) {
          storedInDb = true;
        }
      }

      return res.status(200).json({
        ok: true,
        delivery: 'free-instant',
        storedInDb,
        otpPreview: otpCode,
        challengeToken,
        expiresAt: expiresAtMs,
        expiresInSeconds: 300
      });
    }

    if (action === 'verify') {
      const otp = String(body.otp || '').replace(/[^0-9]/g, '');
      if (otp.length !== 6) {
        return res.status(400).json({ ok: false, error: 'Please enter the 6-digit OTP code.' });
      }

      let verified = false;

      if (supabase) {
        const { data: rows, error: fetchErr } = await supabase
          .from('otp_codes')
          .select('*')
          .eq('phone', cleanPhone)
          .eq('role', role)
          .eq('used', false)
          .order('created_at', { ascending: false })
          .limit(1);

        if (!fetchErr && Array.isArray(rows) && rows.length > 0) {
          const latest = rows[0];
          const notExpired = new Date(latest.expires_at).getTime() > Date.now();
          if (!notExpired) {
            return res.status(401).json({ ok: false, error: 'OTP expired. Please request a new OTP.' });
          }
          if (String(latest.otp_code) !== otp) {
            return res.status(401).json({ ok: false, error: 'Incorrect OTP code. Please check and try again.' });
          }

          await supabase
            .from('otp_codes')
            .update({ used: true })
            .eq('id', latest.id);
          verified = true;
        }
      }

      // Fallback HMAC check if otp_codes table hasn't been created yet
      if (!verified && body.challengeToken && body.expiresAt) {
        if (Number(body.expiresAt) <= Date.now()) {
          return res.status(401).json({ ok: false, error: 'OTP expired. Please request a new OTP.' });
        }
        const expectedToken = createChallengeToken(cleanPhone, role, otp, Number(body.expiresAt));
        if (expectedToken === body.challengeToken) {
          verified = true;
        }
      }

      if (!verified) {
        return res.status(401).json({ ok: false, error: 'Invalid or expired OTP code.' });
      }

      const displayName = name || (role === 'admin' ? 'Store Admin' : 'Customer');

      if (supabase) {
        await supabase
          .from('users')
          .upsert([{
            phone: cleanPhone,
            name: displayName,
            role,
            last_login: new Date().toISOString()
          }], { onConflict: 'phone' })
          .then(() => {})
          .catch(() => {});
      }

      return res.status(200).json({
        ok: true,
        user: {
          phone: cleanPhone,
          name: displayName,
          role,
          isLoggedIn: true,
          adminPin: role === 'admin' ? adminPin : ''
        }
      });
    }

    return res.status(400).json({ ok: false, error: 'Invalid OTP action' });
  } catch (err) {
    console.error('[/api/otp] error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Internal server error' });
  }
}
