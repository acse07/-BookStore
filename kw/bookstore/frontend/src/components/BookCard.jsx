import { useCart } from '../context/CartContext';
import { getImageSrc } from '../api/axios';
import StarRating from './StarRating';
import './BookCard.css';

export default function BookCard({ book, isFavorite = false, onToggleFavorite }) {
  const { addToCart } = useCart();

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(book);
  };

  const handleFavClick = (e) => {
    if (onToggleFavorite) onToggleFavorite(book, e);
  };

  const coverUrl = getImageSrc(book.coverImageUrl) || `https://picsum.photos/seed/book${book.bookId}/400/560`;

  return (
    <article className="book-card-new" id={`book-card-${book.bookId}`}>
      <button
        type="button"
        className={`book-card-heart ${isFavorite ? 'active' : ''}`}
        onClick={handleFavClick}
        aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
      >
        {isFavorite ? '★' : '☆'}
      </button>

      <div className="book-card-new-cover">
        <img src={coverUrl} alt="" loading="lazy" />
      </div>

      <div className="book-card-new-body">
        {(book.categoryName || book.categoryId) && (
          <span className="book-card-chip">{book.categoryName || 'Жанр'}</span>
        )}
        <h4 className="book-card-new-title">{book.title}</h4>
        <p className="book-card-new-author">{book.author}</p>

        <div className="book-card-new-meta">
          <StarRating rating={book.averageRating ?? 0} reviewCount={book.reviewCount ?? 0} size="sm" />
        </div>

        <div className="book-card-new-footer">
          <span className="book-card-new-price">${Number(book.price).toFixed(2)}</span>
          <button type="button" className="book-card-buy" onClick={handleAdd}>
            В корзину
          </button>
        </div>
      </div>
    </article>
  );
}
