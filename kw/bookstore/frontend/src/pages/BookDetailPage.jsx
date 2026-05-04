import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { booksAPI, reviewsAPI, favoritesAPI, getImageSrc } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';
import './BookDetailPage.css';

export default function BookDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [savingReview, setSavingReview] = useState(false);
  const [favorite, setFavorite] = useState(false);

  const loadBookAndReviews = useCallback(async () => {
    const res = await booksAPI.getById(id);
    setBook(res.data);
    const revRes = await reviewsAPI.getForBook(id);
    setReviews(revRes.data || []);
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadBookAndReviews();
        if (isAuthenticated) {
          const favList = await favoritesAPI.getAll();
          if (!cancelled) {
            const has = (favList.data || []).some((row) => row.book?.bookId === Number(id));
            setFavorite(has);
          }
        } else {
          setFavorite(false);
        }
      } catch {
        if (!cancelled) {
          toast.error('Не удалось загрузить книгу');
          setBook(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isAuthenticated, loadBookAndReviews, toast]);

  const handleAddToCart = () => {
    if (book) {
      addToCart(book, qty);
      toast.success(`"${book.title}" добавлена в корзину`);
    }
  };

  const toggleFavorite = async () => {
    if (!book) return;
    if (!isAuthenticated) {
      toast.info('Войдите, чтобы добавить в избранное');
      return;
    }
    try {
      if (favorite) {
        await favoritesAPI.removeByBook(book.bookId);
        setFavorite(false);
        toast.success('Удалено из избранного');
      } else {
        await favoritesAPI.add(book.bookId);
        setFavorite(true);
        toast.success('Добавлено в избранное');
      }
    } catch {
      toast.error('Не удалось обновить избранное');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSavingReview(true);
    try {
      await reviewsAPI.create(id, reviewForm);
      toast.success('Отзыв опубликован');
      await loadBookAndReviews();
      setReviewForm({ rating: 5, comment: '' });
    } catch {
      toast.error('Не удалось сохранить отзыв — возможно, вы уже оставляли мнение.');
    } finally {
      setSavingReview(false);
    }
  };

  const renderStars = (rating) => (
    <div className="detail-stars-static">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= rating ? 'filled' : ''}>
          ★
        </span>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="page page-detail-loading">
        <div className="container loading-screen">
          <div className="spinner" />
          <p>Загрузка книги…</p>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="page">
        <div className="container empty-state flat">
          <h3>Книга не найдена</h3>
          <Link to="/" className="btn btn-primary">
            В каталог
          </Link>
        </div>
      </div>
    );
  }

  const coverUrl = getImageSrc(book.coverImageUrl) || `https://picsum.photos/seed/book${book.bookId}/480/672`;

  return (
    <div className="page book-detail-root" id="book-detail-page">
      <div className="container book-detail-shell">
        <Link to="/" className="book-detail-back">
          ← каталог
        </Link>

        <div className="book-detail-layout">
          <div className="book-detail-cover-col">
            <div className="book-detail-cover-frame">
              <img src={coverUrl} alt={book.title} />
            </div>
          </div>

          <div className="book-detail-main">
            {book.categoryName && <span className="book-detail-genre">{book.categoryName}</span>}
            <h1 className="book-detail-title">{book.title}</h1>
            <p className="book-detail-author">Автор: {book.author}</p>

            <div className="book-detail-rating-row">
              <StarRating
                rating={book.averageRating}
                reviewCount={book.reviewCount}
                size="lg"
              />
            </div>

            <div className="book-detail-pills">
              <span className="pill">ISBN {book.isbn}</span>
              <span className={`pill ${book.stockQuantity > 0 ? 'pill-stock' : 'pill-out'}`}>
                {book.stockQuantity > 0 ? `${book.stockQuantity} на складе` : 'Нет в наличии'}
              </span>
            </div>

            <p className="book-detail-desc">{book.description || 'Описание появится позже.'}</p>

            <div className="book-detail-buy-row">
              <div className="book-detail-price">${Number(book.price).toFixed(2)}</div>
              <div className="book-detail-buy-actions">
                <div className="qty-control detail-qty">
                  <button type="button" className="qty-btn" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                    −
                  </button>
                  <span className="qty-value">{qty}</span>
                  <button type="button" className="qty-btn" onClick={() => setQty((q) => q + 1)}>
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={handleAddToCart}
                  disabled={book.stockQuantity < 1}
                >
                  В корзину
                </button>
                <button type="button" className={`btn btn-secondary fav-toggle ${favorite ? 'active' : ''}`} onClick={toggleFavorite}>
                  {favorite ? '★ В избранном' : '☆ Избранное'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <section className="reviews-block">
          <h2 className="reviews-heading">Отзывы · {reviews.length}</h2>
          {isAuthenticated && (
            <form className="review-form-sheet" onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <span className="form-label">Оценка</span>
                <div className="star-select detail-star-select">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`star-btn ${s <= reviewForm.rating ? 'active' : ''}`}
                      onClick={() => setReviewForm((f) => ({ ...f, rating: s }))}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="review-comment">
                  Комментарий
                </label>
                <textarea
                  id="review-comment"
                  className="form-textarea"
                  value={reviewForm.comment}
                  rows={4}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="Что понравилось, кому порекомендуете..."
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={savingReview}>
                {savingReview ? 'Отправка…' : 'Отправить отзыв'}
              </button>
            </form>
          )}
          {!isAuthenticated && <p className="reviews-login-hint">Войдите, чтобы поделиться мнением о книге.</p>}

          <div className="reviews-feed">
            {reviews.length === 0 ? (
              <p className="reviews-none">Отзывов пока нет — будьте первым.</p>
            ) : (
              reviews.map((r) => (
                <article key={r.reviewId} className="review-card">
                  <div className="review-card-top">
                    <span className="review-author-name">{r.authorName || 'Reader'}</span>
                    {renderStars(r.rating)}
                  </div>
                  {r.comment && <p className="review-text">{r.comment}</p>}
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
