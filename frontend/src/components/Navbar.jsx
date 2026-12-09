import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ScanText, FolderKanban, Wand2, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Link to="/" className="brand">
          <span className="brand__badge">
            <ScanText size={18} />
          </span>
          <span className="brand__name">TextScan</span>
          <span className="brand__tag">OCR Studio</span>
        </Link>

        {user ? (
          <>
            <nav className="nav">
              <NavLink to="/" end className="nav__link">
                <ScanText size={16} />
                <span>Документы</span>
              </NavLink>
              <NavLink to="/collections" className="nav__link">
                <FolderKanban size={16} />
                <span>Коллекции</span>
              </NavLink>
              <NavLink to="/rules" className="nav__link">
                <Wand2 size={16} />
                <span>Автозамены</span>
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className="nav__link">
                  <ShieldCheck size={16} />
                  <span>Администрирование</span>
                </NavLink>
              )}
            </nav>

            <div className="user-pill">
              <span className="user-pill__email">{user.email}</span>
              <span className="user-pill__role">{user.role === 'admin' ? 'Admin' : 'User'}</span>
              <button type="button" className="icon-btn" onClick={logout} title="Выйти">
                <LogOut size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="nav">
            <NavLink to="/login" className="btn btn--ghost">Вход</NavLink>
            <NavLink to="/register" className="btn btn--primary">Регистрация</NavLink>
          </div>
        )}
      </div>
    </header>
  );
}
