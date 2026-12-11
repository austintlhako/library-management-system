import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const { addBook, removeBook, isInList } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const fetchBook = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const response = await fetch(`${API_URL}/books/${id}`, { signal });

        if (response.status === 404) {
          setNotFound(true);
          setBook(null);
          return;
        }

        if (!response.ok) {
          throw new Error(
            `Unable to fetch book details (status ${response.status}).`,
          );
        }

        const data = await response.json();
        setBook(data);
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        setError(err.message || 'Failed to load book details.');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [id],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchBook(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchBook, reloadTick]);

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Unknown';
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return 'Unknown';
    return parsed.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="container page-detail" aria-busy="true">
        <div className="back-link-skeleton skeleton-line" />
        <div className="detail-card skeleton-detail">
          <div className="skeleton-line skeleton-badge" />
          <div className="skeleton-line skeleton-detail-title" />
          <div className="skeleton-line skeleton-author" />
          <div className="skeleton-meta-grid">
            <div className="skeleton-line skeleton-box" />
            <div className="skeleton-line skeleton-box" />
            <div className="skeleton-line skeleton-box" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container page-detail">
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
        <div className="status-card status-empty">
          <h2>Book Not Found</h2>
          <p>We could not find a book matching ID &ldquo;{id}&rdquo;.</p>
          <Link to="/" className="btn btn-primary">
            Browse All Books
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container page-detail">
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
        <div className="status-card status-error" role="alert">
          <h3>Error Loading Book</h3>
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!book) {
    return null;
  }

  const copies = book.totalCopies ?? 1;
  const inList = isInList(book.id);

  const handleToggleReadingList = () => {
    if (inList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  };

  return (
    <div className="container page-detail">
      <Link to="/" className="back-link">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m12 19-7-7 7-7" />
          <path d="M19 12H5" />
        </svg>
        Back to Catalog
      </Link>

      <article className="detail-card">
        <div className="detail-header detail-header-row">
          <div>
            <div className="detail-badges">
              <span className="genre-badge detail-genre-badge">
                {book.genre?.name || 'General'}
              </span>
              <span className="availability-badge">
                {copies > 0 ? 'Available in Catalog' : 'Out of Stock'}
              </span>
            </div>

            <h1 className="detail-title">{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
          </div>

          <div className="detail-actions">
            <button
              type="button"
              className={`btn ${inList ? 'btn-secondary' : 'btn-primary'}`}
              onClick={handleToggleReadingList}
            >
              {inList ? '✓ Remove from Reading List' : '+ Add to Reading List'}
            </button>
          </div>
        </div>

        <dl className="detail-meta-grid">
          <div className="meta-item">
            <dt>ISBN</dt>
            <dd className="mono">{book.isbn}</dd>
          </div>

          <div className="meta-item">
            <dt>Total Copies</dt>
            <dd>
              {copies} {copies === 1 ? 'Copy' : 'Copies'}
            </dd>
          </div>

          <div className="meta-item">
            <dt>Published Date</dt>
            <dd>{formatDate(book.publishedAt)}</dd>
          </div>

          <div className="meta-item">
            <dt>Genre</dt>
            <dd>{book.genre?.name || 'Uncategorized'}</dd>
          </div>

          <div className="meta-item">
            <dt>Catalog ID</dt>
            <dd className="mono">{book.id}</dd>
          </div>

          <div className="meta-item">
            <dt>Added to Catalog</dt>
            <dd>{formatDate(book.createdAt)}</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
