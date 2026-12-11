import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { items, count, removeBook, clearList } = useReadingList();
  const todayStr = new Date().toISOString().split('T')[0];

  const [pickupDate, setPickupDate] = useState(todayStr);
  const [notes, setNotes] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const handleBorrowSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    const summary = {
      id: `req-${Date.now()}`,
      pickupDate,
      notes: notes.trim(),
      books: items.map((b) => ({ id: b.id, title: b.title, author: b.author })),
      submittedAt: new Date().toISOString(),
    };

    setSubmittedRequest(summary);
    clearList();
    setNotes('');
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

      {submittedRequest && (
        <div className="alert-success borrow-success-banner" role="status">
          <div>
            <strong>Borrow request submitted!</strong> Request{' '}
            <span className="mono">{submittedRequest.id}</span> for{' '}
            {submittedRequest.books.length}{' '}
            {submittedRequest.books.length === 1 ? 'book' : 'books'} is
            scheduled for pickup on {submittedRequest.pickupDate}.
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
                <label htmlFor="borrow-pickup-date">Preferred Pickup Date</label>
                <input
                  id="borrow-pickup-date"
                  type="date"
                  value={pickupDate}
                  min={todayStr}
                  onChange={(e) => setPickupDate(e.target.value)}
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

              <button type="submit" className="btn btn-primary btn-block">
                Submit Borrow Request ({count}{' '}
                {count === 1 ? 'Book' : 'Books'})
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
