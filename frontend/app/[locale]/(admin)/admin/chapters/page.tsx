'use client';

import { Suspense, useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Upload, Trash2, Loader2, CheckCircle2, FileText,
  Image as ImageIcon, Edit3, X, Eye, FileUp, Search,
} from 'lucide-react';
import api from '@/lib/api';

/**
 * Convierte texto plano pegado (de Word, Google Docs, Bloc de notas, etc.)
 * en párrafos HTML limpios `<p>...</p>`. Si ya contiene etiquetas HTML de bloque, lo conserva tal cual.
 */
function formatNovelInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const hasHtmlBlocks = /<(p|div|h[1-6]|blockquote|br|ul|ol|li)\b/i.test(trimmed);
  if (hasHtmlBlocks) return trimmed;

  const normalized = trimmed.replace(/\r\n/g, '\n');
  // Si hay doble salto de línea, separar por párrafos; si no, cada línea no vacía es un párrafo
  const blocks = /\n\s*\n/.test(normalized)
    ? normalized.split(/\n\s*\n+/)
    : normalized.split(/\n+/);

  return blocks
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const escaped = block
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br />');
      return `<p>${escaped}</p>`;
    })
    .join('\n');
}

function countWords(text: string): number {
  const clean = text.replace(/<[^>]*>/g, ' ').trim();
  return clean ? clean.split(/\s+/).length : 0;
}

function AdminChaptersContent() {
  const searchParams = useSearchParams();
  const initialSeriesId = searchParams.get('series_id') ?? '';

  const [seriesList, setSeriesList] = useState<any[]>([]);
  const [filterSeriesId, setFilterSeriesId] = useState(initialSeriesId);
  const [filterChapterNum, setFilterChapterNum] = useState('');
  const [chapters, setChapters] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Formulario de nuevo capítulo
  const [seriesId, setSeriesId] = useState(initialSeriesId);
  const [seriesSearch, setSeriesSearch] = useState('');
  const [contentMode, setContentMode] = useState<'images' | 'novel'>('images');
  const [chapterNumber, setChapterNumber] = useState('1');
  const [titleEn, setTitleEn] = useState('');
  const [titleEs, setTitleEs] = useState('');
  const [isFree, setIsFree] = useState(true);
  const [coinCost, setCoinCost] = useState('10');
  const [freeAfterDays, setFreeAfterDays] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [novelEn, setNovelEn] = useState('');
  const [novelEs, setNovelEs] = useState('');
  const [previewNovel, setPreviewNovel] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Modal para editar un capítulo existente (metadatos, páginas o texto de novela)
  const [editingChapter, setEditingChapter] = useState<any | null>(null);
  const [editChapterNumber, setEditChapterNumber] = useState('');
  const [editTitleEn, setEditTitleEn] = useState('');
  const [editTitleEs, setEditTitleEs] = useState('');
  const [editIsFree, setEditIsFree] = useState(true);
  const [editCoinCost, setEditCoinCost] = useState('10');
  const [editFreeAfterDays, setEditFreeAfterDays] = useState('');
  const [editFiles, setEditFiles] = useState<File[]>([]);
  const [editReplacePages, setEditReplacePages] = useState(true);
  const [editIsNovel, setEditIsNovel] = useState(false);
  const [editNovelEn, setEditNovelEn] = useState('');
  const [editNovelEs, setEditNovelEs] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  const fetchChapters = useCallback(async (sid: string, targetPage = 1, chNum = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(targetPage), limit: '50' });
      if (sid) params.set('series_id', sid);
      if (chNum.trim()) params.set('chapter_number', chNum.trim());
      const { data } = await api.get(`/api/admin/chapters?${params.toString()}`);
      setChapters(data.chapters ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setChapters([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api
      .get('/api/admin/series?page=1&limit=200')
      .then(({ data }) => {
        const list = data.series ?? [];
        setSeriesList(list);
        if (!seriesId && list.length > 0) {
          setSeriesId(list[0].id);
          setContentMode(list[0].type === 'novel' ? 'novel' : 'images');
        } else if (seriesId) {
          const found = list.find((s: any) => s.id === seriesId);
          if (found) setContentMode(found.type === 'novel' ? 'novel' : 'images');
        }
      })
      .catch(() => {});
  }, [seriesId]);

  useEffect(() => {
    void fetchChapters(filterSeriesId, page, filterChapterNum);
  }, [filterSeriesId, page, filterChapterNum, fetchChapters]);

  const selectedSeries = seriesList.find((s) => s.id === seriesId);
  const isNovel = contentMode === 'novel';

  const filteredSeriesForUpload = seriesSearch.trim()
    ? seriesList.filter((s) => {
        const q = seriesSearch.trim().toLowerCase();
        const matchesTitle = (s.series_translations ?? []).some((tr: any) =>
          (tr.title ?? '').toLowerCase().includes(q)
        );
        return matchesTitle || (s.slug ?? '').toLowerCase().includes(q);
      })
    : seriesList;

  const handleSeriesChange = (newId: string) => {
    setSeriesId(newId);
    const found = seriesList.find((s) => s.id === newId);
    if (found) {
      setContentMode(found.type === 'novel' ? 'novel' : 'images');
    }
  };

  const handleFilesChange = async (fileList: FileList | null) => {
    if (!fileList) return;
    setError('');
    const extracted: File[] = [];
    for (const file of Array.from(fileList)) {
      if (file.name.toLowerCase().endsWith('.zip')) {
        try {
          const JSZip = (await import('jszip')).default;
          const zip = await JSZip.loadAsync(file);
          for (const [entryName, zipEntry] of Object.entries(zip.files)) {
            if (zipEntry.dir || entryName.startsWith('__MACOSX/') || entryName.split('/').pop()?.startsWith('.')) {
              continue;
            }
            if (!/\.(jpe?g|png|webp|gif|avif)$/i.test(entryName)) continue;
            const blob = await zipEntry.async('blob');
            const ext = entryName.split('.').pop()?.toLowerCase() || 'jpg';
            const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : ext === 'avif' ? 'image/avif' : 'image/jpeg';
            const cleanName = entryName.split('/').pop() || entryName;
            extracted.push(new File([blob], cleanName, { type: mime }));
          }
        } catch {
          setError('No se pudo abrir el archivo .zip. Verifica que contenga imágenes válidas.');
          return;
        }
      } else {
        extracted.push(file);
      }
    }
    const sorted = extracted.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    );
    setFiles(sorted);
  };

  const handleImportTextFile = async (
    file: File | undefined,
    setter: (val: string) => void
  ) => {
    if (!file) return;
    setError('');
    try {
      if (file.name.toLowerCase().endsWith('.docx')) {
        const mammoth = await import('mammoth');
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setter(result.value);
      } else {
        const text = await file.text();
        setter(text);
      }
    } catch {
      setError('No se pudo leer el archivo. Asegúrate de que sea .docx, .txt, .md o .html válido.');
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!seriesId) {
      setError('Selecciona una serie.');
      return;
    }

    if (isNovel && !novelEn.trim() && !novelEs.trim()) {
      setError('Pega el texto del capítulo de novela en inglés o español.');
      return;
    }

    setUploading(true);
    try {
      const translations: Array<{ language: string; title: string }> = [];
      if (titleEn.trim()) {
        translations.push({ language: 'en', title: titleEn.trim() });
        translations.push({ language: 'es', title: titleEn.trim() });
      }

      const { data: created } = await api.post('/api/admin/chapters', {
        series_id: seriesId,
        chapter_number: Number(chapterNumber),
        is_free: isFree,
        coin_cost: isFree ? 0 : Number(coinCost) || 0,
        free_after_days: freeAfterDays ? Number(freeAfterDays) : null,
        translations,
      });

      const chapterId = created.chapter.id;

      if (isNovel) {
        const formatted = formatNovelInput(novelEn);
        await api.post(`/api/admin/chapters/${chapterId}/novel-content`, {
          language: 'en',
          content: formatted,
        });
        await api.post(`/api/admin/chapters/${chapterId}/novel-content`, {
          language: 'es',
          content: formatted,
        });
      } else if (files.length > 0) {
        // Subir páginas en lotes de 40 para no exceder límites de request
        const batchSize = 40;
        for (let i = 0; i < files.length; i += batchSize) {
          const chunk = files.slice(i, i + batchSize);
          const fd = new FormData();
          fd.append('start_page', String(i + 1));
          chunk.forEach((f) => fd.append('pages', f));
          await api.post(`/api/admin/chapters/${chapterId}/pages`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      }

      setMessage(`Capítulo ${chapterNumber} publicado correctamente.`);
      setChapterNumber(String(Number(chapterNumber) + 1));
      setTitleEn('');
      setTitleEs('');
      setFiles([]);
      setNovelEn('');
      setNovelEs('');
      setPreviewNovel(false);
      void fetchChapters(filterSeriesId);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? 'Error al publicar el capítulo.');
    } finally {
      setUploading(false);
    }
  };

  const openEditChapterModal = async (ch: any) => {
    setEditingChapter(ch);
    setEditChapterNumber(String(ch.chapter_number ?? ''));
    const enTitle = ch.chapter_translations?.find((t: any) => t.language === 'en')?.title ?? '';
    const esTitle = ch.chapter_translations?.find((t: any) => t.language === 'es')?.title ?? '';
    setEditTitleEn(enTitle);
    setEditTitleEs(esTitle);
    setEditIsFree(Boolean(ch.is_free));
    setEditCoinCost(String(ch.coin_cost ?? 10));
    setEditFreeAfterDays(ch.free_after_days != null ? String(ch.free_after_days) : '');
    setEditFiles([]);
    setEditReplacePages(true);
    setEditNovelEn('');
    setEditNovelEs('');

    const isNovel =
      ch.series?.type === 'novel' ||
      seriesList.find((s) => s.id === ch.series_id)?.type === 'novel';
    setEditIsNovel(isNovel);

    if (isNovel) {
      setEditLoading(true);
      try {
        const { data } = await api.get(`/api/admin/chapters/${ch.id}/novel-content`);
        const list = data.contents ?? [];
        const en = list.find((c: any) => c.language === 'en')?.content ?? '';
        const es = list.find((c: any) => c.language === 'es')?.content ?? '';
        setEditNovelEn(en);
        setEditNovelEs(es);
      } catch {
        // Si no tiene contenido aún, queda vacío para pegar
      } finally {
        setEditLoading(false);
      }
    }
  };

  const handleEditFilesChange = async (fileList: FileList | null) => {
    if (!fileList) return;
    const extracted: File[] = [];
    for (const file of Array.from(fileList)) {
      if (file.name.toLowerCase().endsWith('.zip')) {
        try {
          const JSZip = (await import('jszip')).default;
          const zip = await JSZip.loadAsync(file);
          for (const [entryName, zipEntry] of Object.entries(zip.files)) {
            if (zipEntry.dir || entryName.startsWith('__MACOSX/') || entryName.split('/').pop()?.startsWith('.')) {
              continue;
            }
            if (!/\.(jpe?g|png|webp|gif|avif)$/i.test(entryName)) continue;
            const blob = await zipEntry.async('blob');
            const ext = entryName.split('.').pop()?.toLowerCase() || 'jpg';
            const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : ext === 'avif' ? 'image/avif' : 'image/jpeg';
            const cleanName = entryName.split('/').pop() || entryName;
            extracted.push(new File([blob], cleanName, { type: mime }));
          }
        } catch {
          alert('No se pudo abrir el archivo .zip. Verifica que contenga imágenes válidas.');
          return;
        }
      } else {
        extracted.push(file);
      }
    }
    extracted.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    setEditFiles(extracted);
  };

  const handleSaveEditedChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChapter) return;
    setEditSaving(true);
    try {
      const parsedNum = Number(editChapterNumber);
      const cleanTitle = (editTitleEn || editTitleEs).trim();
      const translations = [
        { language: 'en', title: cleanTitle || `Chapter ${editChapterNumber}` },
        { language: 'es', title: cleanTitle || `Capítulo ${editChapterNumber}` },
      ];
      await api.patch(`/api/admin/chapters/${editingChapter.id}`, {
        chapter_number: Number.isFinite(parsedNum) ? parsedNum : editingChapter.chapter_number,
        is_free: editIsFree,
        coin_cost: editIsFree ? 0 : Number(editCoinCost) || 10,
        free_after_days: editFreeAfterDays ? Number(editFreeAfterDays) : null,
        translations,
      });

      if (editIsNovel) {
        if (editNovelEn.trim()) {
          await api.post(`/api/admin/chapters/${editingChapter.id}/novel-content`, {
            language: 'en',
            content: formatNovelInput(editNovelEn),
          });
        }
        if (editNovelEs.trim()) {
          await api.post(`/api/admin/chapters/${editingChapter.id}/novel-content`, {
            language: 'es',
            content: formatNovelInput(editNovelEs),
          });
        }
      } else if (editFiles.length > 0) {
        const batchSize = 40;
        for (let i = 0; i < editFiles.length; i += batchSize) {
          const chunk = editFiles.slice(i, i + batchSize);
          const fd = new FormData();
          fd.append('start_page', String(i + 1));
          if (i === 0 && editReplacePages) {
            fd.append('replace', 'true');
          }
          chunk.forEach((f) => fd.append('pages', f));
          await api.post(`/api/admin/chapters/${editingChapter.id}/pages`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      }

      setMessage(`Capítulo ${editChapterNumber || editingChapter.chapter_number} actualizado correctamente.`);
      setEditingChapter(null);
      void fetchChapters(filterSeriesId);
    } catch (err: any) {
      alert(err?.response?.data?.error ?? 'Error al guardar los cambios del capítulo.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeleteChapter = async (id: string, num: number) => {
    if (!confirm(`¿Eliminar el capítulo ${num}?`)) return;
    try {
      await api.delete(`/api/admin/chapters/${id}`);
      void fetchChapters(filterSeriesId);
    } catch (err: any) {
      alert(err?.response?.data?.error ?? 'Error al eliminar (requiere rol admin).');
    }
  };

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[var(--color-text)]">Capítulos</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Sube nuevos capítulos (imágenes de cómic o texto de novela) y gestiona precios en monedas.
        </p>
      </div>

      {/* Formulario de subida */}
      <form
        onSubmit={handleCreateChapter}
        className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Upload size={18} className="text-[var(--color-primary)]" />
            Subir nuevo capítulo
          </h2>

          {/* Selector explícito de tipo de contenido */}
          <div className="inline-flex rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] p-1">
            <button
              type="button"
              onClick={() => setContentMode('images')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                !isNovel
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <ImageIcon size={14} />
              Imágenes (Cómic)
            </button>
            <button
              type="button"
              onClick={() => setContentMode('novel')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                isNovel
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <FileText size={14} />
              Texto (Novela)
            </button>
          </div>
        </div>

        {message && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
            <CheckCircle2 size={16} />
            {message}
          </div>
        )}
        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2 space-y-2">
            <label className="block text-xs text-[var(--color-text-muted)]">Serie / Novela *</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                type="text"
                value={seriesSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setSeriesSearch(val);
                  if (val.trim()) {
                    const q = val.trim().toLowerCase();
                    const firstMatch = seriesList.find((s) =>
                      (s.series_translations ?? []).some((tr: any) =>
                        (tr.title ?? '').toLowerCase().includes(q)
                      ) || (s.slug ?? '').toLowerCase().includes(q)
                    );
                    if (firstMatch) handleSeriesChange(firstMatch.id);
                  }
                }}
                placeholder="Escribe o pega el nombre de la novela o serie..."
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl pl-8 pr-8 py-2 text-sm focus:outline-none focus:border-[var(--color-primary)]"
              />
              {seriesSearch && (
                <button
                  type="button"
                  onClick={() => setSeriesSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <select
              value={seriesId}
              onChange={(e) => handleSeriesChange(e.target.value)}
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
            >
              {filteredSeriesForUpload.length === 0 ? (
                <option value="">No se encontraron series con ese nombre</option>
              ) : (
                filteredSeriesForUpload.map((s) => {
                  const t =
                    s.series_translations?.find((x: any) => x.language === 'en')?.title ??
                    s.series_translations?.[0]?.title ??
                    s.slug;
                  return (
                    <option key={s.id} value={s.id}>
                      {t} ({s.type})
                    </option>
                  );
                })
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--color-text-muted)] mb-1">Número de capítulo *</label>
            <input
              type="number"
              step="0.1"
              required
              value={chapterNumber}
              onChange={(e) => setChapterNumber(e.target.value)}
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[var(--color-text-muted)] mb-1">Título del capítulo (opcional)</label>
          <input
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="The Beginning"
            className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
          />
        </div>

        {/* Acceso / Monedas */}
        <div className="flex flex-wrap items-center gap-6 p-4 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)]">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isFree}
              onChange={(e) => setIsFree(e.target.checked)}
              className="accent-[var(--color-primary)]"
            />
            Capítulo gratuito
          </label>

          {!isFree && (
            <>
              <div className="flex items-center gap-2">
                <label className="text-xs text-[var(--color-text-muted)]">Costo (monedas):</label>
                <input
                  type="number"
                  min="1"
                  value={coinCost}
                  onChange={(e) => setCoinCost(e.target.value)}
                  className="w-24 bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-[var(--color-text-muted)]">Gratis tras (días, opc.):</label>
                <input
                  type="number"
                  min="1"
                  placeholder="—"
                  value={freeAfterDays}
                  onChange={(e) => setFreeAfterDays(e.target.value)}
                  className="w-20 bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
            </>
          )}
        </div>

        {/* Contenido: novela o páginas */}
        {isNovel ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[var(--color-text-muted)]">
                Pega el texto directamente (Word, Google Docs o Bloc de notas) o importa un archivo <strong>Word (.docx)</strong> / <strong>.txt</strong>. Los párrafos se formatean solos al guardar.
              </p>
              <button
                type="button"
                onClick={() => setPreviewNovel((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs border border-[var(--color-border)] hover:bg-white/5"
              >
                <Eye size={13} />
                {previewNovel ? 'Ocultar vista previa' : 'Vista previa'}
              </button>
            </div>

            {selectedSeries && selectedSeries.type !== 'novel' && (
              <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                Nota: esta serie está marcada como tipo <strong>{selectedSeries.type}</strong>. Si es una novela, asegúrate de crearla o editarla con tipo <strong>novel</strong> en Series.
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text)]">
                  <FileText size={13} className="text-[var(--color-primary)]" />
                  Texto del capítulo — {countWords(novelEn)} palabras
                </label>
                <label className="inline-flex items-center gap-1 text-[11px] text-[var(--color-primary)] cursor-pointer hover:underline">
                  <FileUp size={12} />
                  Subir Word (.docx / .txt)
                  <input
                    type="file"
                    accept=".docx,.txt,.md,.html"
                    className="hidden"
                    onChange={(e) => void handleImportTextFile(e.target.files?.[0], setNovelEn)}
                  />
                </label>
              </div>
              <textarea
                rows={14}
                value={novelEn}
                onChange={(e) => setNovelEn(e.target.value)}
                placeholder="Paste your chapter text here...&#10;&#10;Separate paragraphs with a blank line."
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl p-3.5 text-sm leading-relaxed focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>

            {previewNovel && (novelEn.trim() || novelEs.trim()) && (
              <div className="rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] p-5 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Vista previa de lectura
                </p>
                <div
                  className="novel-reader max-h-72 overflow-y-auto !p-0 text-sm"
                  dangerouslySetInnerHTML={{
                    __html: formatNovelInput(novelEn.trim() ? novelEn : novelEs),
                  }}
                />
              </div>
            )}
          </div>
        ) : (
          <div>
            <label className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)] mb-2">
              <ImageIcon size={13} /> Páginas del capítulo (se ordenan automáticamente por nombre de archivo)
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-primary)] rounded-xl p-6 cursor-pointer transition-colors bg-[var(--color-bg)]/50">
              <Upload size={24} className="text-[var(--color-text-muted)] mb-2" />
              <span className="text-sm font-medium text-[var(--color-text)]">
                {files.length > 0
                  ? `${files.length} páginas seleccionadas (${files[0].name} ... ${files[files.length - 1].name})`
                  : 'Haz clic para seleccionar imágenes (JPG, PNG, WEBP) o un archivo .ZIP'}
              </span>
              <input
                type="file"
                multiple
                accept="image/*,.zip"
                className="hidden"
                onChange={(e) => void handleFilesChange(e.target.files)}
              />
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? 'Subiendo capítulo...' : 'Publicar capítulo'}
        </button>
      </form>

      {/* Listado de capítulos */}
      <div className="rounded-2xl bg-[var(--color-card)] border border-[var(--color-border)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-bold text-base">
            Capítulos {total > 0 ? `(${total})` : ''}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              step="0.5"
              value={filterChapterNum}
              onChange={(e) => {
                setFilterChapterNum(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar cap. #"
              className="w-28 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-1.5 text-xs"
            />
            <select
              value={filterSeriesId}
              onChange={(e) => {
                setFilterSeriesId(e.target.value);
                setPage(1);
              }}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-1.5 text-xs"
            >
              <option value="">Todas las series</option>
              {seriesList.map((s) => {
                const t =
                  s.series_translations?.find((x: any) => x.language === 'en')?.title ??
                  s.series_translations?.[0]?.title ??
                  s.slug;
                return (
                  <option key={s.id} value={s.id}>
                    {t}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
          </div>
        ) : chapters.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--color-text-muted)]">
            No hay capítulos que mostrar.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--color-bg)]/60 text-xs uppercase text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
                <tr>
                  <th className="px-4 py-3">Serie</th>
                  <th className="px-4 py-3">Capítulo</th>
                  <th className="px-4 py-3">Páginas</th>
                  <th className="px-4 py-3">Acceso</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {chapters.map((ch) => {
                  const sTitle =
                    ch.series?.series_translations?.find((t: any) => t.language === 'en')?.title ??
                    ch.series?.series_translations?.[0]?.title ??
                    ch.series?.slug ??
                    '—';
                  const isNovelRow = ch.series?.type === 'novel';
                  return (
                    <tr key={ch.id} className="hover:bg-white/5">
                      <td className="px-4 py-3 font-medium">
                        {sTitle}{' '}
                        {isNovelRow && (
                          <span className="ml-1.5 text-[10px] uppercase px-1.5 py-0.5 rounded bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
                            novel
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-primary)] font-semibold">
                        Ch. {ch.chapter_number}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text-muted)]">
                        {isNovelRow ? 'Texto' : (ch.pages_count ?? 0)}
                      </td>
                      <td className="px-4 py-3">
                        {ch.is_free ? (
                          <span className="text-xs text-green-400">Gratis</span>
                        ) : (
                          <span className="text-xs text-[var(--color-accent)]">🪙 {ch.coin_cost}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => void openEditChapterModal(ch)}
                          className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-white/5"
                          title="Editar capítulo"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteChapter(ch.id, ch.chapter_number)}
                          className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-red-400 hover:bg-red-500/10"
                          title="Eliminar"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs text-[var(--color-text-muted)]">
            <span>
              Página {page} de {totalPages} ({total} capítulos)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] hover:bg-white/5 disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] hover:bg-white/5 disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal para editar capítulo existente */}
      {editingChapter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setEditingChapter(null)}
          />
          <form
            onSubmit={handleSaveEditedChapter}
            className="relative bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--color-text)]">
                Editar capítulo {editingChapter.chapter_number}
              </h3>
              <button
                type="button"
                onClick={() => setEditingChapter(null)}
                className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--color-text-muted)] mb-1">
                  Número de capítulo
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={editChapterNumber}
                  onChange={(e) => setEditChapterNumber(e.target.value)}
                  className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--color-text-muted)] mb-1">
                  Título del capítulo (opcional)
                </label>
                <input
                  type="text"
                  value={editTitleEn || editTitleEs}
                  onChange={(e) => {
                    setEditTitleEn(e.target.value);
                    setEditTitleEs(e.target.value);
                  }}
                  placeholder="Opcional"
                  className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editIsFree}
                  onChange={(e) => setEditIsFree(e.target.checked)}
                />
                Capítulo gratuito
              </label>
              {!editIsFree && (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--color-text-muted)]">Monedas:</span>
                    <input
                      type="number"
                      min="1"
                      value={editCoinCost}
                      onChange={(e) => setEditCoinCost(e.target.value)}
                      className="w-20 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--color-text-muted)]">Gratis tras (días):</span>
                    <input
                      type="number"
                      min="1"
                      value={editFreeAfterDays}
                      onChange={(e) => setEditFreeAfterDays(e.target.value)}
                      placeholder="Nunca"
                      className="w-24 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm"
                    />
                  </div>
                </>
              )}
            </div>

            {editIsNovel ? (
              editLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
                </div>
              ) : (
                <div>
                  <label className="block text-xs text-[var(--color-text-muted)] mb-1">
                    Texto del capítulo — {countWords(editNovelEn || editNovelEs)} palabras
                  </label>
                  <textarea
                    rows={14}
                    value={editNovelEn || editNovelEs}
                    onChange={(e) => {
                      setEditNovelEn(e.target.value);
                      setEditNovelEs(e.target.value);
                    }}
                    placeholder="Paste chapter text..."
                    className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl p-3 text-sm leading-relaxed"
                  />
                </div>
              )
            ) : (
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs text-[var(--color-text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editReplacePages}
                    onChange={(e) => setEditReplacePages(e.target.checked)}
                  />
                  Reemplazar todas las páginas actuales al subir nuevas imágenes o .zip
                </label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--color-border)] rounded-xl p-5 cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                  <FileUp size={22} className="text-[var(--color-primary)] mb-1.5" />
                  <span className="text-sm font-medium">
                    {editFiles.length > 0
                      ? `${editFiles.length} imágenes nuevas listas para subir`
                      : 'Opcional: seleccionar nuevas imágenes o .zip'}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    Si no seleccionas archivos, solo se guardarán los datos del capítulo
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,.zip"
                    className="hidden"
                    onChange={(e) => void handleEditFilesChange(e.target.files)}
                  />
                </label>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingChapter(null)}
                className="px-4 py-2 rounded-xl border border-[var(--color-border)] text-sm hover:bg-white/5"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={editSaving || editLoading}
                className="px-5 py-2 rounded-xl bg-[var(--color-primary)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {editSaving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminChaptersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--color-primary)]" />
        </div>
      }
    >
      <AdminChaptersContent />
    </Suspense>
  );
}
