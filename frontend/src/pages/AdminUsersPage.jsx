import React, { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.items || []);
    } catch {
      setError('Недостаточно прав или ошибка загрузки списка пользователей');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleBlock = async (u) => {
    try {
      await api.patch(`/admin/users/${u.id}`, { blocked: !u.blocked });
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка изменения статуса');
    }
  };

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Панель администратора</h1>
          <p className="muted">Управление учётными записями пользователей и контроль доступа к сервису</p>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      {loading ? (
        <div className="empty-state"><div className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Email пользователя</th>
                <th>Роль</th>
                <th>Дата регистрации</th>
                <th>Статус</th>
                <th>Управление</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.email}</strong></td>
                  <td><span className="lang-chip">{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleString('ru-RU')}</td>
                  <td>
                    <span className={`status-badge ${u.blocked ? 'status-badge--failed' : 'status-badge--done'}`}>
                      {u.blocked ? 'Заблокирован' : 'Активен'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn ${u.blocked ? 'btn--secondary' : 'btn--danger'}`}
                      onClick={() => toggleBlock(u)}
                    >
                      {u.blocked ? <><ShieldCheck size={14} /> Разблокировать</> : <><ShieldAlert size={14} /> Заблокировать</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
