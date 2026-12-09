import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Download, Copy, Check, Trash2 } from 'lucide-react';
import { api, API_BASE_URL } from '../api/client';

export default function RecognitionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [collections, setCollections] = useState([]);
  const [text, setText] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [recRes, colRes] = await Promise.all([
          api.get(`/recognitions/${id}`),
          api.get('/collections'),
        ]);
        if (!active) return;
        setItem(recRes.data);
        setText(recRes.data.text || '');
        setCollectionId(recRes.data.image?.collectionId || '');
        setCollections(colRes.data || []);

        const imgBlobRes = await api.get(`/recognitions/${id}/image`, { responseType: 'blob' });
        if (active) setImageUrl(URL.createObjectURL(imgBlobRes.data));
      } catch {
        if (active) setNotice('Не удалось загрузить карточку документа');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setNotice('');
    try {
      const { data } = await api.patch(`/recognitions/${id}`, { text, collectionId: collectionId || null });
      setItem(data);
      setNotice('Изменения успешно сохранены в базе данных');
    } catch {
      setNotice('Ошибка сохранения текста');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    const res = await api.get(`/recognitions/${id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `textscan-${id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    await api.delete(`/recognitions/${id}`);
    navigate('/');
  };

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" />
        <p>Загрузка результатов распознавания...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="empty-state">
        <p>Документ не найден</p>
        <Link to="/" className="btn btn--primary">Вернуться назад</Link>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <Link to="/" className="back-link"><ArrowLeft size={15} /> Назад к документам</Link>
          <h1>{item.image?.originalName}</h1>
          <p className="muted">
            Язык: {item.languageCode} · Достоверность: {item.confidence != null ? `${Number(item.confidence).toFixed(1)}%` : '—'} ·
            Время OCR: {item.durationMs || 0} мс
          </p>
        </div>

        <div className="btn-row">
          <button type="button" className="btn btn--ghost" onClick={handleDownload}>
            <Download size={15} />
            <span>Скачать .TXT</span>
          </button>
          <button type="button" className="btn btn--danger" onClick={handleDelete}>
            <Trash2 size={15} />
            <span>Удалить</span>
          </button>
        </div>
      </div>

      {notice && <div className="alert alert--info">{notice}</div>}

      <div className="split-view">
        <div className="panel">
          <h3>Исходное изображение</h3>
          {imageUrl ? (
            <img src={imageUrl} alt={item.image?.originalName} className="preview-img" />
          ) : (
            <div className="empty-state">Предпросмотр недоступен</div>
          )}
        </div>

        <div className="panel stack">
          <div className="panel__head">
            <h3>Распознанный текст (редактор)</h3>
            <button type="button" className="btn btn--ghost" onClick={handleCopy}>
              {copied ? <><Check size={14} /> Скопировано</> : <><Copy size={14} /> Копировать</>}
            </button>
          </div>

          <label className="field">
            <span>Коллекция документа</span>
            <select value={collectionId} onChange={(e) => setCollectionId(e.target.value)} className="select">
              <option value="">Без коллекции</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <textarea
            className="textarea"
            rows={14}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <div className="btn-row justify-end">
            <button type="button" className="btn btn--primary" onClick={handleSave} disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Сохранение...' : 'Сохранить изменения'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
