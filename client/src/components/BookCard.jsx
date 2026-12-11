import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function getAccentPalette(seedString = '') {
  const palettes = [
    { bg: '#eef2ff', border: '#c7d2fe', text: '#3730a3' },
    { bg: '#ecfdf5', border: '#a7f3d0', text: '#065f46' },
    { bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
    { bg: '#fdf2f8', border: '#fbcfe8', text: '#9d174d' },
    { bg: '#f0f9ff', border: '#bae6fd', text: '#075985' },
  ];
  let hash = 0;
  for (let i = 0; i < seedString.length; i += 1) {
    hash = seedString.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palettes[Math.abs(hash) % palettes.length];
}

export default function BookCard({ book }) {
  const { addBook, removeBook, isInList } = useReadingList();
  const inList = isInList(book.id);

  const genreName = book.genre?.name || 'General';
  const palette = getAccentPalette(genreName);
  const publishedYear = book.publishedAt
    ? new Date(book.publishedAt).getFullYear()
    : null;
  const copies = book.totalCopies ?? 1;

  const handleToggleReadingList = () => {
    if (inList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  };

  return (
    <article className="book-card">
      <div
        className="book-card-accent"
        style={{ backgroundColor: palette.text }}
        aria-hidden="true"
      />
      <div className="book-card-body">
        <div className="book-card-top">
          <span
            className="genre-badge"
            style={{
              backgroundColor: palette.bg,
              borderColor: palette.border,
              color: palette.text,
            }}
          >
            {genreName}
          </span>
          {publishedYear && !Number.isNaN(publishedYear) && (
            <span className="book-year">{publishedYear}</span>
          )}
        </div>

        <Link to={`/books/${book.id}`} className="book-card-link">
          <h3 className="book-title">{book.title}</h3>
        </Link>
        <p className="book-author">by {book.author}</p>

        <div className="book-card-meta-row">
          <span className="copies-pill">
            <span className="copies-dot" aria-hidden="true" />
            {copies} {copies === 1 ? 'copy' : 'copies'}
          </span>
        </div>

        <div className="book-card-footer">
          <button
            type="button"
            className={`reading-list-toggle ${inList ? 'in-list' : ''}`}
            onClick={handleToggleReadingList}
          >
            {inList ? '✓ In Reading List' : '+ Reading List'}
          </button>

          <Link to={`/books/${book.id}`} className="view-details">
            Details
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
