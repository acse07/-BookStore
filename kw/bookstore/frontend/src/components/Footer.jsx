import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer" id="main-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-logo-mark">BookStore</span>
          <p className="footer-tagline">Подбор книг по жанру, цене и отзывам читателей.</p>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-heading">Навигация</h4>
          <Link to="/" className="footer-link">
            Каталог
          </Link>
          <Link to="/cart" className="footer-link">
            Корзина
          </Link>
          <Link to="/orders" className="footer-link">
            Заказы
          </Link>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-heading">Аккаунт</h4>
          <Link to="/login" className="footer-link">
            Вход
          </Link>
          <Link to="/register" className="footer-link">
            Регистрация
          </Link>
          <Link to="/favorites" className="footer-link">
            Избранное
          </Link>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-heading">Сервис</h4>
          <span className="footer-muted">Доставка — макет учебного проекта.</span>
        </div>
      </div>
      <div className="footer-bottom container">
        <span>© 2026 BookStore</span>
      </div>
    </footer>
  );
}
