import './StarRating.css';

/** Compact star display (supports half-steps visually via rounding). */
export default function StarRating({ rating, reviewCount = null, size = 'md' }) {
  const hasScore = rating != null && !Number.isNaN(Number(rating)) && Number(rating) > 0;
  const count = Number(reviewCount) || 0;

  if (!hasScore || count <= 0) {
    return <span className="star-rating-muted">нет отзывов</span>;
  }

  const clamped = Math.min(5, Math.max(0, Number(rating)));
  const full = Math.floor(clamped);
  const frac = clamped - full;
  const hasHalf = frac >= 0.35 && frac < 0.95;
  const extraFull = frac >= 0.95 ? 1 : 0;

  const sizeClass = size === 'sm' ? 'stars-sm' : size === 'lg' ? 'stars-lg' : '';

  const spans = [];
  let used = Math.min(5, full + extraFull);
  for (let i = 1; i <= 5; i++) {
    let cls = 'star-empty';
    if (used >= i) cls = 'star-full';
    else if (hasHalf && used + 1 === i) cls = 'star-half';
    spans.push(<span key={i} className={cls} aria-hidden />);
  }

  const label = `${clamped.toFixed(1)} из 5 · ${count} отзывов`;

  return (
    <div className={`star-rating ${sizeClass}`} role="img" aria-label={label}>
      <div className="star-row">{spans}</div>
      <span className="star-rating-score">{clamped.toFixed(1)}</span>
      {count > 0 && <span className="star-rating-count">({count})</span>}
    </div>
  );
}
