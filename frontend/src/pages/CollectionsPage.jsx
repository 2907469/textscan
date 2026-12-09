import React, { useState, useEffect } from 'react';
import { FolderPlus, Trash2, Edit3, Check, X } from 'lucide-react';
import { api } from '../api/client';

export default function CollectionsPage() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#2563eb');
  const [description, setDescription] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/collections');
      setItems(data);
    } catch {
      setError('Ошибка загрузки коллекций');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.post('/collections', { name, color, description });
      setName('');
      setDescription('');
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Не удалось создать коллекцию');
    }
  };

  const handleUpdate = async (id) => {
    if (!editName.trim()) return;
    await api.patch(`/collections/${id}`, { name: editName });
    setEditId(null);
    await load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/collections/${id}`);
    await load();
  };

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Коллекции документов</h1>
          <p className="muted">Группировка распознанных изображений по проектам, договорам и учебным дисциплинам</p>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          type="text"
          className="input"
          placeholder="Название коллекции (например, Договоры 2026)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          className="input"
          placeholder="Краткое описание"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          type="color"
          className="color-picker"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          title="Цвет метки"
        />
        <button type="submit" className="btn btn--primary">
          <FolderPlus size={16} />
          <span>Создать</span>
        </button>
      </form>

      {loading ? (
        <div className="empty-state"><div className="spinner" /></div>
      ) : (
        <div className="cards-grid">
          {items.map((col) => (
            <div key={col.id} className="doc-card">
              <div className="doc-card__top">
                <span className="dot" style={{ backgroundColor: col.color }} />
                <span className="muted small">Документов: {col.itemsCount}</span>
              </div>

              {editId === col.id ? (
                <div className="btn-row">
                  <input
                    className="input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  <button type="button" className="icon-btn" onClick={() => handleUpdate(col.id)}><Check size={16} /></button>
                  <button type="button" className="icon-btn" onClick={() => setEditId(null)}><X size={16} /></button>
                </div>
              ) : (
                <h3>{col.name}</h3>
              )}

              <p className="muted small">{col.description || 'Описание не задано'}</p>

              <div className="doc-card__actions">
                <button
                  type="button"
                  className="btn btn--ghost flex-1"
                  onClick={() => { setEditId(col.id); setEditName(col.name); }}
                >
                  <Edit3 size={14} />
                  <span>Переименовать</span>
                </button>
                <button type="button" className="btn btn--danger" onClick={() => handleDelete(col.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
