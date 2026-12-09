import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { api } from '../api/client';

export default function PostRulesPage() {
  const [rules, setRules] = useState([]);
  const [title, setTitle] = useState('');
  const [pattern, setPattern] = useState('');
  const [replacement, setReplacement] = useState('');
  const [isRegex, setIsRegex] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/post-rules');
    setRules(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !pattern) return;
    await api.post('/post-rules', { title, pattern, replacement, isRegex, isActive: true });
    setTitle('');
    setPattern('');
    setReplacement('');
    setIsRegex(false);
    await load();
  };

  const toggleActive = async (rule) => {
    await api.patch(`/post-rules/${rule.id}`, {
      title: rule.title,
      pattern: rule.pattern,
      replacement: rule.replacement,
      isRegex: rule.isRegex,
      isActive: !rule.isActive,
    });
    await load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/post-rules/${id}`);
    await load();
  };

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Правила постобработки OCR</h1>
          <p className="muted">Автоматическая нормализация распознанного текста и исправление типовых артефактов сканирования</p>
        </div>
      </div>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          className="input"
          placeholder="Название правила (напр. Убрать двойные пробелы)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          className="input"
          placeholder="Искать шаблон"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          required
        />
        <input
          className="input"
          placeholder="Заменить на"
          value={replacement}
          onChange={(e) => setReplacement(e.target.value)}
        />
        <label className="checkbox-label">
          <input type="checkbox" checked={isRegex} onChange={(e) => setIsRegex(e.target.checked)} />
          <span>RegExp</span>
        </label>
        <button type="submit" className="btn btn--primary">
          <Plus size={16} />
          <span>Добавить</span>
        </button>
      </form>

      {loading ? (
        <div className="empty-state"><div className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Шаблон поиска</th>
                <th>Замена</th>
                <th>Тип</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.title}</strong></td>
                  <td><code>{r.pattern}</code></td>
                  <td><code>{r.replacement || '""'}</code></td>
                  <td>{r.isRegex ? 'RegExp' : 'Текст'}</td>
                  <td>
                    <button type="button" className="btn btn--ghost" onClick={() => toggleActive(r)}>
                      {r.isActive ? <><ToggleRight size={16} className="accent-icon" /> Активно</> : <><ToggleLeft size={16} /> Выкл.</>}
                    </button>
                  </td>
                  <td>
                    <button type="button" className="btn btn--danger" onClick={() => handleDelete(r.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {rules.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted center">Правила постобработки ещё не добавлены</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
