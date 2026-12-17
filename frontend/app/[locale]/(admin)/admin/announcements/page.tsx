'use client';

import { useEffect, useState } from 'react';
import {
  Megaphone,
  Plus,
  Edit3,
  Trash2,
  Pin,
  Eye,
  EyeOff,
  Loader2,
  ExternalLink,
  X,
} from 'lucide-react';
import api from '@/lib/api';
import {
  AnnouncementItem,
  PLATFORM_META,
  PlatformLogo,
} from '@/components/common/AnnouncementsSection';

const PLATFORMS = [
  { value: 'discord', label: 'Discord' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'x', label: 'X / Twitter' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'announcement', label: 'Anuncio general' },
];

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [platform, setPlatform] = useState('discord');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isPinned, setIsPinned] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/admin/announcements');
      setItems(data.announcements ?? []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setPlatform('discord');
    setTitle('');
    setMessage('');
    setLinkUrl('');
    setSortOrder('0');
    setIsPinned(false);
    setIsActive(true);
  };

  const startEdit = (item: AnnouncementItem) => {
    setEditingId(item.id);
    setPlatform(item.platform || 'announcement');
    setTitle(item.title);
    setMessage(item.message ?? '');
    setLinkUrl(item.link_url ?? '');
    setSortOrder(String(item.sort_order ?? 0));
    setIsPinned(Boolean(item.is_pinned));
    setIsActive(Boolean(item.is_active));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        platform,
        title: title.trim(),
        message: message.trim(),
        link_url: linkUrl.trim(),
        sort_order: Number(sortOrder) || 0,
        is_pinned: isPinned,
        is_active: isActive,
      };
      if (editingId) {
        await api.patch(`/api/admin/announcements/${editingId}`, payload);
      } else {
        await api.post('/api/admin/announcements', payload);
      }
      resetForm();
      await load();
    } catch (err: any) {
      alert(err?.response?.data?.error ?? 'Error al guardar el anuncio.');
    } finally {
      setSaving(false);
    }
  };

  const toggleField = async (item: AnnouncementItem, field: 'is_active' | 'is_pinned') => {
    try {
      await api.patch(`/api/admin/announcements/${item.id}`, {
        [field]: !item[field],
      });
      await load();
    } catch {
      alert('No se pudo actualizar.');
    }
  };

  const handleDelete = async (item: AnnouncementItem) => {
    if (!confirm(`¿Eliminar el anuncio "${item.title}"?`)) return;
    try {
      await api.delete(`/api/admin/announcements/${item.id}`);
      if (editingId === item.id) resetForm();
      await load();
    } catch {
      alert('No se pudo eliminar.');
    }
  };

  const previewMeta = PLATFORM_META[platform] ?? PLATFORM_META.announcement;

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[var(--color-text)] flex items-center gap-2.5">
          <Megaphone className="text-[var(--color-primary)]" />
          Anuncios y Redes Sociales
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Configura los anuncios que aparecen antes de &quot;Latest Updates&quot; en la portada, incluido el anuncio fijo de Discord y tus redes sociales.
        </p>
      </div>

      {/* Formulario crear / editar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base flex items-center gap-2">
            {editingId ? <Edit3 size={17} /> : <Plus size={17} />}
            {editingId ? 'Editar anuncio' : 'Nuevo anuncio o red social'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            >
              <X size={14} /> Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[var(--color-text-muted)] mb-1">
              Logo / Plataforma
            </label>
            <div className="flex items-center gap-2">
              <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${previewMeta.bg} ${previewMeta.text}`}>
                <PlatformLogo platform={platform} size={20} />
              </div>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
              >
                {PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs text-[var(--color-text-muted)] mb-1">
              Título *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: ¡Únete a nuestro Discord!"
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[var(--color-text-muted)] mb-1">
            Mensaje
          </label>
          <textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ej: Conversa con la comunidad y entérate de los nuevos capítulos al instante."
            className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl p-3 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div className="sm:col-span-3">
            <label className="block text-xs text-[var(--color-text-muted)] mb-1">
              Enlace al hacer clic (URL de Discord, Instagram, TikTok, etc.)
            </label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://discord.gg/tu-servidor"
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--color-text-muted)] mb-1">
              Orden
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="accent-[var(--color-primary)]"
            />
            Fijado primero
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[var(--color-primary)]"
            />
            Visible en portada
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          {editingId ? 'Guardar cambios' : 'Publicar anuncio'}
        </button>
      </form>

      {/* Lista */}
      <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--color-border)]">
          <h2 className="font-bold text-base">Anuncios configurados ({items.length})</h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--color-text-muted)]">
            No hay anuncios creados todavía.
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {items.map((item) => {
              const meta = PLATFORM_META[item.platform] ?? PLATFORM_META.announcement;
              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    !item.is_active ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${meta.bg} ${meta.text}`}
                    >
                      <PlatformLogo platform={item.platform} size={20} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[var(--color-text)]">
                          {item.title}
                        </span>
                        {item.is_pinned && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                            <Pin size={10} /> Fijado
                          </span>
                        )}
                        {!item.is_active && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-[var(--color-text-muted)]">
                            Oculto
                          </span>
                        )}
                      </div>
                      {item.message && (
                        <p className="text-xs text-[var(--color-text-muted)] mt-0.5 line-clamp-2">
                          {item.message}
                        </p>
                      )}
                      {item.link_url && (
                        <a
                          href={item.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[var(--color-primary)] hover:underline mt-1 break-all"
                        >
                          <ExternalLink size={11} />
                          {item.link_url}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => void toggleField(item, 'is_pinned')}
                      title={item.is_pinned ? 'Desfijar' : 'Fijar primero'}
                      className={`p-2 rounded-lg hover:bg-white/5 ${
                        item.is_pinned ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
                      }`}
                    >
                      <Pin size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleField(item, 'is_active')}
                      title={item.is_active ? 'Ocultar' : 'Mostrar'}
                      className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-white/5"
                    >
                      {item.is_active ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      title="Editar"
                      className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-white/5"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      title="Eliminar"
                      className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
