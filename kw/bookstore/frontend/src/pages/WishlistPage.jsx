import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { favoritesAPI, getImageSrc } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';
import './WishlistPage.css';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const toast = useToast();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await favoritesAPI.getAll();
        if (!cancelled) setItems(res.data || []);
      } catch {
        if (!cancelled) {
          toast.error('Не удалось загрузить избранное');
          setItems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only; avoid re-fetch when toast identity changes
  }, []);

  const handleRemove = async (favoriteId) => {
    try {
      await favoritesAPI.remove(favoriteId);
      setItems((prev) => prev.filter((i) => i.favoriteId !== favoriteId));
      toast.success('Убрано из избранного');
    } catch {
      toast.error('Не удалось удалить');
    }
  };

  const handleAddToCart = (book) => {
    addToCart(book);
    toast.success(`«${book.title}» в корзине`);
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container loading-screen">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="page favorites-page" id="favorites-page">
      <div className="container">
        <header className="page-header favorites-header">
          <h1 className="page-title">Избранное</h1>
          <p className="page-subtitle">Сохраняйте книги и возвращайтесь к ним позже.</p>
        </header>

        {items.length === 0 ? (
          <div className="empty-state stagger">
            <div className="empty-state-icon" aria-hidden>
              ☆
            </div>
            <h3>Пока пусто</h3>
            <p className="page-subtitle">Отметьте ★ на карточке книги из каталога.</p>
            <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>
              В каталог
            </Link>
          </div>
        ) : (
          <div className="favorites-grid stagger">
            {items.map(({ favoriteId, book }) => (
              <article key={favoriteId} className="favorite-card glass">
                <Link to={`/books/${book.bookId}`} className="favorite-cover-link">
                  <img
                    src={getImageSrc(book.coverImageUrl) || `https://picsum.photos/seed/book${book.bookId}/280/392`}
                    alt=""
                    className="favorite-cover"
                  />
                </Link>
                <div className="favorite-body">
                  <span className="favorite-genre">{book.categoryName || 'Книга'}</span>
                  <h4>{book.title}</h4>
                  <p>{book.author}</p>
                  <StarRating rating={book.averageRating} reviewCount={book.reviewCount} size="sm" />
                  <div className="favorite-footer">
                    <span className="favorite-price">${Number(book.price).toFixed(2)}</span>
                    <div className="favorite-actions">
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAddToCart(book)}>
                        В корзину
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemove(favoriteId)}>
                        Удалить
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
