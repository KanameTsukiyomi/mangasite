import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../services/supabase';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// ── GET /api/comments?series_id=...&chapter_id=... ───────────────
router.get('/', async (req: Request, res: Response) => {
  const seriesId = req.query.series_id as string | undefined;
  const chapterId = req.query.chapter_id as string | undefined;

  if (!seriesId && !chapterId) {
    res.status(400).json({ error: 'series_id o chapter_id requerido' });
    return;
  }

  let query = supabaseAdmin
    .from('comments')
    .select('id, user_id, series_id, chapter_id, parent_id, content, created_at, profiles(id, username, avatar_url, role)')
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .limit(200);

  if (chapterId) {
    query = query.eq('chapter_id', chapterId);
  } else if (seriesId) {
    query = query.eq('series_id', seriesId).is('chapter_id', null);
  }

  const { data, error } = await query;
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json({ comments: data ?? [] });
});

// ── POST /api/comments — crear comentario o respuesta ────────────
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { series_id, chapter_id, parent_id, content } = req.body as {
    series_id?: string;
    chapter_id?: string | null;
    parent_id?: string | null;
    content?: string;
  };

  const clean = (content ?? '').trim();
  if (!series_id) {
    res.status(400).json({ error: 'series_id requerido' });
    return;
  }
  if (!clean || clean.length > 2000) {
    res.status(400).json({ error: 'El comentario debe tener entre 1 y 2000 caracteres' });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from('comments')
    .insert({
      user_id:    req.user!.id,
      series_id,
      chapter_id: chapter_id || null,
      parent_id:  parent_id || null,
      content:    clean,
    })
    .select('id, user_id, series_id, chapter_id, parent_id, content, created_at, profiles(id, username, avatar_url, role)')
    .single();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(201).json({ comment: data });
});

// ── DELETE /api/comments/:id — borrar comentario propio o admin ──
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const { data: existing } = await supabaseAdmin
    .from('comments')
    .select('id, user_id')
    .eq('id', id)
    .single();

  if (!existing) {
    res.status(404).json({ error: 'Comentario no encontrado' });
    return;
  }

  const isStaff = ['admin', 'moderator'].includes(req.user!.role);
  if (existing.user_id !== req.user!.id && !isStaff) {
    res.status(403).json({ error: 'No tienes permiso para borrar este comentario' });
    return;
  }

  const { error } = await supabaseAdmin
    .from('comments')
    .update({ is_deleted: true })
    .eq('id', id);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json({ ok: true });
});

export default router;
