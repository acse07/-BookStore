import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-mark">B</span>
          <span className="logo-text-stack">
            <span className="logo-text-muted">reading room</span>
            <span className="logo-text-brand">BookStore</span>
          </span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" className="nav-link" onClick={closeMenu} end>
            Каталог
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/orders" className="nav-link" onClick={closeMenu}>
                Заказы
              </NavLink>
              <NavLink to="/favorites" className="nav-link" onClick={closeMenu}>
                Избранное
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin" className="nav-link nav-link-admin" onClick={closeMenu}>
              Админ
            </NavLink>
          )}

          <div className="nav-mobile-auth">
            {isAuthenticated ? (
              <>
                <span className="nav-user-greeting">{user?.firstName || user?.email}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  Выйти
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                  Вход
                </NavLink>
                <NavLink to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Регистрация
                </NavLink>
              </>
            )}
          </div>
        </div>

        <div className="navbar-actions">
          <Link to="/cart" className="cart-btn" id="cart-button" aria-label="Корзина">
            <span aria-hidden>🛒</span>
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>

          <div className="navbar-auth">
            {isAuthenticated ? (
              <div className="user-menu">
                <span className="user-name" title={user?.email}>{user?.firstName || user?.email}</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Выйти
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Вход
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Регистрация
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className={`burger ${menuOpen ? 'active' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {menuOpen && <div className="nav-overlay" role="presentation" onClick={closeMenu} />}
    </nav>
  );
}
