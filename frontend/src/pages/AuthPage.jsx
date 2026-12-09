import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ScanText, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(email, password);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      const apiErr = err.response?.data;
      if (apiErr?.errors?.length) {
        setError(apiErr.errors.map((x) => x.message).join('. '));
      } else {
        setError(apiErr?.error || 'Ошибка авторизации. Проверьте введённые данные.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-card__logo">
          <ScanText size={26} />
        </div>
        <h1>{isRegister ? 'Создание аккаунта TextScan' : 'Вход в систему TextScan'}</h1>
        <p className="muted">
          {isRegister
            ? 'Зарегистрируйтесь для распознавания документов, управления коллекциями и шаблонами'
            : 'Введите учётные данные для доступа к личному архиву распознаваний'}
        </p>

        {error && <div className="alert alert--error">{error}</div>}

        <form onSubmit={handleSubmit} className="stack">
          <label className="field">
            <span>Электронная почта</span>
            <div className="input-icon">
              <Mail size={16} />
              <input
                type="email"
                required
                placeholder="student@bsuir.by"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>

          <label className="field">
            <span>Пароль (минимум 8 символов)</span>
            <div className="input-icon">
              <Lock size={16} />
              <input
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </label>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            {submitting ? 'Выполняется...' : isRegister ? 'Зарегистрироваться' : 'Войти в кабинет'}
          </button>
        </form>

        <div className="auth-card__footer">
          {isRegister ? (
            <span>Уже есть аккаунт? <Link to="/login">Войти</Link></span>
          ) : (
            <span>Нет учётной записи? <Link to="/register">Создать аккаунт</Link></span>
          )}
        </div>
      </div>
    </div>
  );
}
