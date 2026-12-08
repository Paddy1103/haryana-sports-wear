import {
  getSupabaseAdmin,
  verifyAdminRequest,
  readJsonBody,
  STORAGE_BUCKET
} from './_supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return res.status(503).json({
      configured: false,
      error: 'Supabase is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.'
    });
  }

  if (!verifyAdminRequest(req)) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing Admin PIN' });
  }

  try {
    const { fileName = 'file', folder = 'images' } = await readJsonBody(req);

    // Ensure storage bucket exists and is public
    const { data: bucketInfo } = await supabase.storage.getBucket(STORAGE_BUCKET);
    if (!bucketInfo) {
      await supabase.storage.createBucket(STORAGE_BUCKET, {
        public: true,
        fileSizeLimit: 52428800 // 50 MB
      });
    }

    const safeFolder = folder === 'videos' ? 'videos' : 'images';
    const cleanName = String(fileName)
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '-');
    const filePath = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${cleanName}`;

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUploadUrl(filePath, { upsert: true });

    if (error) throw error;

    const { data: publicData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    return res.status(200).json({
      configured: true,
      signedUrl: data.signedUrl,
      token: data.token,
      path: filePath,
      publicUrl: publicData.publicUrl
    });
  } catch (err) {
    console.error('[/api/upload-url] error:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate upload URL' });
  }
}
