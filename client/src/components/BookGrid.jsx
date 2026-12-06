import { useState, useEffect, useCallback } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search, onResetFilters }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const fetchBooks = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (genreId) {
          params.set('genreId', genreId);
        }
        if (search) {
          params.set('search', search);
        }

        const queryString = params.toString();
        const url = `${API_URL}/books${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, { signal });

        if (!response.ok) {
          throw new Error(
            `Unable to load books (server responded with ${response.status}).`,
          );
        }

        const data = await response.json();
        setBooks(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        setError(
          err.message ||
            'Something went wrong while fetching the library catalog.',
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [genreId, search],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchBooks, reloadTick]);

  const handleRetry = () => {
    setReloadTick((prev) => prev + 1);
  };

  if (loading) {
    return (
      <section aria-label="Loading books" aria-busy="true">
        <div className="results-meta">
          <div className="skeleton-line skeleton-meta" />
        </div>
        <div className="book-grid">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="book-card skeleton-card">
              <div className="skeleton-line skeleton-badge" />
              <div className="skeleton-line skeleton-title" />
              <div className="skeleton-line skeleton-author" />
              <div className="skeleton-line skeleton-footer" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <div className="status-card status-error" role="alert">
        <div className="status-icon" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
        </div>
        <h3>Could Not Load Catalog</h3>
        <p>{error}</p>
        <button type="button" className="btn btn-primary" onClick={handleRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    const hasFilters = Boolean(genreId || search);
    return (
      <div className="status-card status-empty">
        <div className="status-icon" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            <path d="M9 10h6" />
          </svg>
        </div>
        <h3>No Books Found</h3>
        <p>
          {hasFilters
            ? 'No books match your current search query or genre filter.'
            : 'The library catalog currently has no books listed.'}
        </p>
        {hasFilters && onResetFilters && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onResetFilters}
          >
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <section aria-label="Book catalog results">
      <div className="results-meta">
        <span>
          Showing <strong>{books.length}</strong>{' '}
          {books.length === 1 ? 'book' : 'books'}
        </span>
      </div>
      <div className="book-grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </section>
  );
}
