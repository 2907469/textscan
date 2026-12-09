import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, Search, FileText, Trash2, ExternalLink, RefreshCw, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { api } from '../api/client';
import { useDebounce } from '../hooks/useDebounce';

export default function DashboardPage() {
  const [items, setItems] = useState([]);
  const [collections, setCollections] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Фильтры
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  // Форма загрузки нового скана
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadLang, setUploadLang] = useState('rus+eng');
  const [uploadCollection, setUploadCollection] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch.trim()) params.q = debouncedSearch.trim();
      if (langFilter !== 'all') params.lang = langFilter;
      if (collectionFilter) params.collectionId = collectionFilter;

      const [recRes, colRes, langRes] = await Promise.all([
        api.get('/recognitions', { params }),
        api.get('/collections'),
        api.get('/languages'),
      ]);
      setItems(recRes.data.items || []);
      setCollections(colRes.data || []);
      setLanguages(langRes.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Не удалось загрузить список документов');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, langFilter, collectionFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Автообновление статуса, если есть задачи в статусе processing
  useEffect(() => {
    const hasProcessing = items.some((x) => x.status === 'processing');
    if (!hasProcessing) return;
    const timer = setInterval(loadData, 2500);
    return () => clearInterval(timer);
  }, [items, loadData]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('image', selectedFile);
      form.append('lang', uploadLang);
      if (uploadCollection) form.append('collectionId', uploadCollection);

      await api.post('/recognitions', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSelectedFile(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка загрузки изображения');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    const backup = items;
    setItems((prev) => prev.filter((x) => x.id !== id));
    try {
      await api.delete(`/recognitions/${id}`);
    } catch {
      setItems(backup);
      setError('Не удалось удалить документ');
    }
  };

  const metrics = useMemo(() => {
    const done = items.filter((x) => x.status === 'done' && x.confidence != null);
    const avg = done.length
      ? (done.reduce((acc, x) => acc + Number(x.confidence), 0) / done.length).toFixed(1)
      : '0.0';
    return { total: items.length, doneCount: done.length, avgConfidence: avg };
  }, [items]);

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Рабочая область распознавания (OCR)</h1>
          <p className="muted">
            Загружайте сканы и фотографии документов для автоматического извлечения текста с постобработкой
          </p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={loadData}>
          <RefreshCw size={15} />
          <span>Обновить</span>
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-card__label">Документов в выборке</span>
          <strong className="kpi-card__value">{metrics.total}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-card__label">Успешно распознано</span>
          <strong className="kpi-card__value">{metrics.doneCount}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-card__label">Средняя достоверность OCR</span>
          <strong className="kpi-card__value">{metrics.avgConfidence}%</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-card__label">Активных коллекций</span>
          <strong className="kpi-card__value">{collections.length}</strong>
        </div>
      </div>

      <form className="upload-panel" onSubmit={handleUpload}>
        <div className="upload-panel__drop">
          <UploadCloud size={24} className="accent-icon" />
          <div>
            <strong>{selectedFile ? selectedFile.name : 'Выберите изображение (JPEG, PNG, WebP до 10 МБ)'}</strong>
            <p className="muted small">Предварительная обработка: автоповорот, градации серого и нормализация контраста</p>
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          />
        </div>

        <div className="upload-panel__controls">
          <select value={uploadLang} onChange={(e) => setUploadLang(e.target.value)} className="select">
            {languages.length ? (
              languages.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))
            ) : (
              <>
                <option value="rus+eng">Русский + English</option>
                <option value="rus">Русский</option>
                <option value="eng">English</option>
              </>
            )}
          </select>

          <select value={uploadCollection} onChange={(e) => setUploadCollection(e.target.value)} className="select">
            <option value="">Без коллекции</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <button type="submit" className="btn btn--primary" disabled={!selectedFile || uploading}>
            {uploading ? 'Отправка...' : 'Распознать текст'}
          </button>
        </div>
      </form>

      <div className="filter-bar">
        <div className="input-icon flex-1">
          <Search size={16} />
          <input
            type="search"
            placeholder="Поиск по распознанному тексту..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} className="select">
          <option value="all">Все языки</option>
          <option value="rus">Русский (rus)</option>
          <option value="eng">English (eng)</option>
          <option value="rus+eng">Смешанный (rus+eng)</option>
        </select>
        <select value={collectionFilter} onChange={(e) => setCollectionFilter(e.target.value)} className="select">
          <option value="">Все коллекции</option>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      {loading ? (
        <div className="empty-state">
          <div className="spinner" />
          <p>Загрузка архива распознаваний...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <FileText size={36} className="muted" />
          <h3>Документы не найдены</h3>
          <p className="muted">Загрузите первое изображение выше или измените фильтры поиска.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {items.map((item) => (
            <article key={item.id} className="doc-card">
              <div className="doc-card__top">
                <span className={`status-badge status-badge--${item.status}`}>
                  {item.status === 'done' && <><CheckCircle2 size={13} /> Готово</>}
                  {item.status === 'processing' && <><Clock size={13} /> Обработка</>}
                  {item.status === 'failed' && <><AlertTriangle size={13} /> Ошибка</>}
                </span>
                <span className="lang-chip">{item.languageCode}</span>
              </div>

              <h3 className="doc-card__title" title={item.image?.originalName}>
                {item.image?.originalName || 'Документ без имени'}
              </h3>

              {item.image?.collection && (
                <span
                  className="col-badge"
                  style={{ borderColor: item.image.collection.color, color: item.image.collection.color }}
                >
                  {item.image.collection.name}
                </span>
              )}

              <p className="doc-card__excerpt">
                {item.text ? `${item.text.slice(0, 130)}${item.text.length > 130 ? '...' : ''}` : 'Текст ещё не сформирован'}
              </p>

              <div className="doc-card__meta">
                <span>Точность: {item.confidence != null ? `${Number(item.confidence).toFixed(1)}%` : '—'}</span>
                <span>{item.durationMs ? `${(item.durationMs / 1000).toFixed(2)} с` : ''}</span>
              </div>

              <div className="doc-card__actions">
                <Link to={`/recognitions/${item.id}`} className="btn btn--secondary flex-1">
                  <ExternalLink size={14} />
                  <span>Открыть</span>
                </Link>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => handleDelete(item.id)}
                  title="Удалить"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
