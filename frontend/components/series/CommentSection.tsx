'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLocale } from 'next-intl';
import { MessageSquare, Send, Reply, Trash2, Loader2 } from 'lucide-react';
import { Link } from '@/lib/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import api from '@/lib/api';

interface CommentProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  role: string;
}

interface CommentItem {
  id: string;
  user_id: string | null;
  series_id: string;
  chapter_id: string | null;
  parent_id: string | null;
  content: string;
  created_at: string;
  profiles?: CommentProfile | null;
}

export function CommentSection({
  seriesId,
  chapterId,
  className = '',
}: {
  seriesId: string;
  chapterId?: string;
  className?: string;
}) {
  const locale = useLocale();
  const isEs = locale === 'es';
  const { user } = useAuthStore();

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyTo, setReplyTo] = useState<CommentItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState('');

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ series_id: seriesId });
      if (chapterId) params.set('chapter_id', chapterId);
      const { data } = await api.get(`/api/comments?${params.toString()}`);
      setComments(data.comments ?? []);
    } catch {
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [seriesId, chapterId]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  const handleSubmit = async (e: React.FormEvent, parentId: string | null = null) => {
    e.preventDefault();
    const text = (parentId ? replyText : content).trim();
    if (!text) return;
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/api/comments', {
        series_id: seriesId,
        chapter_id: chapterId ?? null,
        parent_id: parentId,
        content: text,
      });
      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
      }
      if (parentId) {
        setReplyText('');
        setReplyTo(null);
      } else {
        setContent('');
      }
    } catch (err: any) {
      setError(err?.response?.data?.error ?? (isEs ? 'No se pudo publicar el comentario.' : 'Could not post comment.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/api/comments/${id}`);
      setComments((prev) => prev.filter((c) => c.id !== id && c.parent_id !== id));
    } catch {
      // noop
    }
  };

  const rootComments = comments.filter((c) => !c.parent_id);
  const repliesByParent = comments.reduce<Record<string, CommentItem[]>>((acc, c) => {
    if (c.parent_id) {
      if (!acc[c.parent_id]) acc[c.parent_id] = [];
      acc[c.parent_id].push(c);
    }
    return acc;
  }, {});

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(isEs ? 'es-ES' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  const isStaff = user && ['admin', 'moderator'].includes(user.role);

  return (
    <section className={`space-y-5 ${className}`}>
      <div className="flex items-center gap-2">
        <MessageSquare size={18} className="text-[var(--color-primary)]" />
        <h2 className="text-lg font-bold text-[var(--color-text)]">
          {isEs ? 'Comentarios' : 'Comments'} ({comments.length})
        </h2>
      </div>

      {/* Formulario principal */}
      {user ? (
        <form
          onSubmit={(e) => void handleSubmit(e, null)}
          className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-4 space-y-3"
        >
          {error && <p className="text-xs text-red-400">{error}</p>}
          <textarea
            rows={3}
            maxLength={2000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              isEs
                ? 'Escribe un comentario respetuoso sobre esta obra...'
                : 'Write a respectful comment...'
            }
            className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl p-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 focus:outline-none focus:border-[var(--color-primary)]"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--color-text-muted)]">
              {content.length}/2000
            </span>
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <Send size={13} />
              {submitting ? '...' : (isEs ? 'Comentar' : 'Post Comment')}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[var(--color-text-muted)]">
            {isEs
              ? 'Inicia sesión para dejar un comentario o responder a otros lectores.'
              : 'Sign in to leave a comment or reply to other readers.'}
          </p>
          <Link
            href={'/login' as any}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-semibold hover:opacity-90 flex-shrink-0"
          >
            {isEs ? 'Iniciar sesión' : 'Sign In'}
          </Link>
        </div>
      )}

      {/* Lista de comentarios */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
        </div>
      ) : rootComments.length === 0 ? (
        <div className="rounded-2xl bg-[var(--color-card)]/60 border border-[var(--color-border)] py-10 text-center text-sm text-[var(--color-text-muted)]">
          {isEs ? 'Aún no hay comentarios. ¡Sé el primero en comentar!' : 'No comments yet. Be the first to comment!'}
        </div>
      ) : (
        <div className="space-y-3">
          {rootComments.map((c) => {
            const author = c.profiles?.username ?? (isEs ? 'Usuario' : 'User');
            const avatar = c.profiles?.avatar_url;
            const replies = [...(repliesByParent[c.id] ?? [])].reverse();
            const canDelete = user && (user.id === c.user_id || isStaff);

            return (
              <div
                key={c.id}
                className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/40 flex items-center justify-center text-xs font-bold text-[var(--color-primary)] overflow-hidden flex-shrink-0">
                    {avatar ? (
                      <img src={avatar} alt={author} className="w-full h-full object-cover" />
                    ) : (
                      author.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[var(--color-text)]">{author}</span>
                      {c.profiles?.role === 'admin' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                          Admin
                        </span>
                      )}
                      <span className="text-xs text-[var(--color-text-muted)]">{formatDate(c.created_at)}</span>
                    </div>
                    <p className="text-sm text-[var(--color-text)] mt-1 whitespace-pre-wrap break-words">
                      {c.content}
                    </p>
                    <div className="flex items-center gap-4 mt-2">
                      {user && (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTo(replyTo?.id === c.id ? null : c);
                            setReplyText('');
                          }}
                          className="inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                        >
                          <Reply size={12} />
                          {isEs ? 'Responder' : 'Reply'}
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(c.id)}
                          className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={12} />
                          {isEs ? 'Eliminar' : 'Delete'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Caja de respuesta */}
                {replyTo?.id === c.id && (
                  <form
                    onSubmit={(e) => void handleSubmit(e, c.id)}
                    className="ml-11 flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      maxLength={2000}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={isEs ? `Responder a ${author}...` : `Reply to ${author}...`}
                      className="flex-1 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-1.5 text-xs text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]"
                    />
                    <button
                      type="submit"
                      disabled={submitting || !replyText.trim()}
                      className="px-3 py-1.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                    >
                      {isEs ? 'Enviar' : 'Send'}
                    </button>
                  </form>
                )}

                {/* Respuestas anidadas */}
                {replies.length > 0 && (
                  <div className="ml-11 space-y-2.5 pt-2 border-t border-[var(--color-border)]/60">
                    {replies.map((r) => {
                      const rAuthor = r.profiles?.username ?? (isEs ? 'Usuario' : 'User');
                      const rAvatar = r.profiles?.avatar_url;
                      const rCanDelete = user && (user.id === r.user_id || isStaff);
                      return (
                        <div key={r.id} className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center text-[10px] font-bold text-[var(--color-primary)] overflow-hidden flex-shrink-0">
                            {rAvatar ? (
                              <img src={rAvatar} alt={rAuthor} className="w-full h-full object-cover" />
                            ) : (
                              rAuthor.slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-xs text-[var(--color-text)]">{rAuthor}</span>
                              {r.profiles?.role === 'admin' && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                                  Admin
                                </span>
                              )}
                              <span className="text-[11px] text-[var(--color-text-muted)]">{formatDate(r.created_at)}</span>
                              {rCanDelete && (
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(r.id)}
                                  className="text-[11px] text-red-400 hover:text-red-300 ml-auto"
                                >
                                  {isEs ? 'Eliminar' : 'Delete'}
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-[var(--color-text)] mt-0.5 whitespace-pre-wrap break-words">
                              {r.content}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
