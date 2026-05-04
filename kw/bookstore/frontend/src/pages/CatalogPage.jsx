import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { booksAPI, categoriesAPI, favoritesAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BookCard from '../components/BookCard';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import './CatalogPage.css';

const PAGE_SIZE = 12;

export default function CatalogPage() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favoriteBookIds, setFavoriteBookIds] = useState(() => new Set());
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 360);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortValue, setSortValue] = useState('title,asc');

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const sentinelRef = useRef(null);
  const loadMoreBusy = useRef(false);

  const filterKey = useMemo(
    () =>
      JSON.stringify({
        debouncedSearch,
        categoryFilter,
        minPrice,
        maxPrice,
        sortValue,
      }),
    [debouncedSearch, categoryFilter, minPrice, maxPrice, sortValue]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isAuthenticated) {
        queueMicrotask(() => {
          if (!cancelled) setFavoriteBookIds(new Set());
        });
        return;
      }
      try {
        const res = await favoritesAPI.getAll();
        if (!cancelled) {
          const next = new Set((res.data || []).map((row) => row.book?.bookId).filter(Boolean));
          setFavoriteBookIds(next);
        }
      } catch {
        if (!cancelled) setFavoriteBookIds(new Set());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    let cancelled = false;
    async function fetchCategories() {
      try {
        const catRes = await categoriesAPI.getAll();
        if (!cancelled) setCategories(catRes.data || []);
      } catch {
        if (!cancelled) setCategories([]);
      }
    }
    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchBooksPage = useCallback(
    async (pageIndex, append) => {
      const params = {
        page: pageIndex,
        size: PAGE_SIZE,
        sort: sortValue,
      };

      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (categoryFilter) params.categoryId = categoryFilter;
      const min = minPrice.trim() === '' ? null : Number(minPrice);
      const max = maxPrice.trim() === '' ? null : Number(maxPrice);
      if (min !== null && !Number.isNaN(min)) params.minPrice = min;
      if (max !== null && !Number.isNaN(max)) params.maxPrice = max;

      const res = await booksAPI.getPage(params);
      const data = res.data;
      const content = data.content || [];
      const total = typeof data.totalPages === 'number' ? data.totalPages : 1;
      if (append) {
        setBooks((prev) => {
          const seen = new Set(prev.map((b) => b.bookId));
          const merged = [...prev];
          for (const b of content) {
            if (!seen.has(b.bookId)) merged.push(b);
          }
          return merged;
        });
      } else {
        setBooks(content);
      }
      setTotalPages(total);
      setPage(pageIndex);
      return total;
    },
    [debouncedSearch, categoryFilter, minPrice, maxPrice, sortValue]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setPage(0);
      try {
        await fetchBooksPage(0, false);
      } catch {
        if (!cancelled) {
          toast.error('Не удалось загрузить каталог');
          setBooks([]);
          setTotalPages(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- filterKey batches filter deps intentionally
  }, [filterKey]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || loadMoreBusy.current) return;
    const nextPage = page + 1;
    if (nextPage >= totalPages || totalPages < 2) return;
    loadMoreBusy.current = true;
    setLoadingMore(true);
    try {
      await fetchBooksPage(nextPage, true);
    } catch {
      toast.error('Ошибка подгрузки');
    } finally {
      setLoadingMore(false);
      loadMoreBusy.current = false;
    }
  }, [loading, loadingMore, page, totalPages, fetchBooksPage, toast]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || loading) return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting) loadMore();
      },
      { rootMargin: '120px', threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading, loadMore]);

  const handleToggleFavorite = async (book, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!isAuthenticated) {
      toast.info('Войдите, чтобы добавлять в избранное');
      return;
    }
    const id = book.bookId;
    const inFav = favoriteBookIds.has(id);
    try {
      if (inFav) {
        await favoritesAPI.removeByBook(id);
        setFavoriteBookIds((prev) => {
          const n = new Set(prev);
          n.delete(id);
          return n;
        });
      } else {
        await favoritesAPI.add(id);
        setFavoriteBookIds((prev) => new Set(prev).add(id));
      }
    } catch {
      toast.error('Не удалось обновить избранное');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('');
    setMinPrice('');
    setMaxPrice('');
    setSortValue('title,asc');
  };

  const hasMore = page < totalPages - 1 && totalPages > 0;

  return (
    <div className="page catalog-root" id="catalog-page">
      <div className="container catalog-inner">
        <header className="catalog-hero">
          <p className="catalog-kicker">каталог</p>
          <h1 className="catalog-title">
            Читальный зал
            <span className="catalog-title-accent">BookStore</span>
          </h1>
          <p className="catalog-lead">
          Поиск, фильтры и бесконечная прокрутка — просто и удобно.
          </p>
        </header>

        <section className="catalog-panel">
          <div className="catalog-search">
            <span className="catalog-field-label">Поиск</span>
            <div className="catalog-search-input-wrap">
              <span className="catalog-search-icon" aria-hidden />
              <input
                type="search"
                className="catalog-input"
                placeholder="Название, автор или ISBN…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoComplete="off"
              />
              {debouncedSearch !== search && search.trim() && (
                <span className="catalog-search-hint">ищем…</span>
              )}
            </div>
          </div>

          <div className="catalog-filters">
            <label className="catalog-field">
              <span className="catalog-field-label">Жанр</span>
              <select
                className="catalog-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">Все жанры</option>
                {categories.map((c) => (
                  <option key={c.categoryId} value={c.categoryId}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="catalog-field catalog-field-price">
              <span className="catalog-field-label">Цена от</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                className="catalog-input catalog-input-num"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </label>

            <label className="catalog-field catalog-field-price">
              <span className="catalog-field-label">до</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                className="catalog-input catalog-input-num"
                placeholder="∞"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </label>

            <label className="catalog-field catalog-field-grow">
              <span className="catalog-field-label">Сортировка</span>
              <select className="catalog-select" value={sortValue} onChange={(e) => setSortValue(e.target.value)}>
                <option value="title,asc">Название (А→Я)</option>
                <option value="title,desc">Название (Я→А)</option>
                <option value="price,asc">Цена: сначала дешевле</option>
                <option value="price,desc">Цена: сначала дороже</option>
                <option value="author,asc">Автор</option>
              </select>
            </label>

            <button type="button" className="btn btn-secondary catalog-reset" onClick={resetFilters}>
              Сбросить
            </button>
          </div>
        </section>

        {loading ? (
          <div className="catalog-grid skeleton-grid">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <div key={i} className="skeleton catalog-skel-card" />
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="catalog-empty">
            <p className="catalog-empty-title">Ничего не нашлось</p>
            <p className="catalog-empty-text">Измените поиск или сбросьте фильтры.</p>
          </div>
        ) : (
          <>
            <p className="catalog-meta">
              Показано <strong>{books.length}</strong>
              {totalPages > 1 && (
                <>
                  {' '}
                  · страница <strong>{page + 1}</strong> из <strong>{totalPages}</strong>
                </>
              )}
            </p>

            <div className="catalog-grid">
              {books.map((book) => (
                <Link key={book.bookId} to={`/books/${book.bookId}`} className="catalog-card-link">
                  <BookCard
                    book={book}
                    isFavorite={favoriteBookIds.has(book.bookId)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                </Link>
              ))}
            </div>

            {(hasMore || loadingMore) && (
              <div ref={sentinelRef} className="catalog-sentinel">
                {loadingMore && (
                  <div className="catalog-loading-more">
                    <div className="spinner spinner-sm" />
                    <span>Загрузка…</span>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
