import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { items, count, removeBook, clearList } = useReadingList();
  const todayStr = new Date().toISOString().split('T')[0];

  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setError(null);
    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          bookIds: items.map((book) => book.id),
          dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Unable to submit borrow request.';
        throw new Error(message);
      }

      const createdList = Array.isArray(data) ? data : [data];
      setSubmittedRequest({
        count: createdList.length,
        dueDate,
        firstId: createdList[0]?.id,
      });
      clearList();
      setNotes('');
    } catch (err) {
      setError(
        err.message || 'Something went wrong submitting your borrow request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-reading-list">
      <section className="hero-banner">
        <span className="hero-eyebrow">Protected Patron Service</span>
        <h1>Your Reading List &amp; Borrow Request</h1>
        <p>
          Review the books saved to your reading list and submit a borrow
          request for pickup at the circulation desk.
        </p>
      </section>

      {error && (
        <div className="alert-error" role="alert">
          {error}
        </div>
      )}

      {submittedRequest && (
        <div className="alert-success borrow-success-banner" role="status">
          <div>
            <strong>Borrow request submitted!</strong> Requested{' '}
            {submittedRequest.count}{' '}
            {submittedRequest.count === 1 ? 'book' : 'books'} (due{' '}
            {submittedRequest.dueDate}).
          </div>
          <Link to="/" className="btn btn-secondary btn-sm">
            Browse More Books
          </Link>
        </div>
      )}

      {count === 0 ? (
        <div className="status-card status-empty">
          <h3>Your Reading List Is Empty</h3>
          <p>
            Explore the library catalog and add books to your reading list to
            prepare a borrow request.
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="booking-layout">
          <section className="panel-card" aria-label="Saved books">
            <div className="panel-header-row">
              <h2 className="panel-title">
                Selected Books <span className="count-badge">{count}</span>
              </h2>
              <button
                type="button"
                className="btn-text-danger"
                onClick={clearList}
              >
                Clear All
              </button>
            </div>

            <ul className="reading-list-items">
              {items.map((book) => (
                <li key={book.id} className="reading-list-item">
                  <div className="reading-list-item-info">
                    <Link
                      to={`/books/${book.id}`}
                      className="reading-list-book-title"
                    >
                      {book.title}
                    </Link>
                    <span className="reading-list-book-meta">
                      by {book.author}
                      {book.genre?.name ? ` • ${book.genre.name}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-text-danger"
                    onClick={() => removeBook(book.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <aside className="panel-card" aria-label="Borrow request form">
            <h2 className="panel-title">Submit Borrow Request</h2>
            <form onSubmit={handleBorrowSubmit} className="booking-form">
              <div className="form-group">
                <label htmlFor="borrow-due-date">Requested Return Date</label>
                <input
                  id="borrow-due-date"
                  type="date"
                  value={dueDate}
                  min={todayStr}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="borrow-notes">Circulation Notes (Optional)</label>
                <textarea
                  id="borrow-notes"
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any pickup instructions for the librarian..."
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting}
              >
                {submitting
                  ? 'Submitting...'
                  : `Submit Borrow Request (${count} ${count === 1 ? 'Book' : 'Books'})`}
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
