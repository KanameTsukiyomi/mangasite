import { Router } from 'express';
import { supabaseAdmin } from '../services/supabase';

const router = Router();

/**
 * GET /api/settings
 * Devuelve la configuración pública del sitio (colores, nombre, etc.)
 * Usado por el ThemeProvider del frontend para aplicar variables CSS.
 */
router.get('/', async (_req, res) => {
  const { data, error } = await supabaseAdmin
    .from('site_settings')
    .select('key, value');

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  const settings = (data ?? []).reduce<Record<string, string>>((acc, row) => {
    acc[row.key] = row.value ?? '';
    return acc;
  }, {});

  res.json({ settings });
});

/**
 * POST /api/settings/visit
 * Registra una visita a la web (página pública).
 */
router.post('/visit', async (req, res) => {
  const { path, visitor_id } = (req.body ?? {}) as { path?: string; visitor_id?: string };
  const cleanPath = typeof path === 'string' && path.startsWith('/') ? path.slice(0, 300) : '/';
  const cleanVisitor = typeof visitor_id === 'string' ? visitor_id.slice(0, 80) : null;
  await supabaseAdmin.from('site_visits').insert({
    path: cleanPath,
    visitor_id: cleanVisitor,
  });
  res.json({ ok: true });
});

export default router;
