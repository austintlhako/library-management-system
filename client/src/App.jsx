import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">Athenaeum</span>
              <span className="brand-tagline">Library Catalog</span>
            </span>
          </Link>

          <nav className="header-nav" aria-label="Primary">
            <Link to="/" className="nav-link">
              Browse Catalog
            </Link>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route
            path="*"
            element={
              <div className="container">
                <div className="status-card">
                  <h2>Page Not Found</h2>
                  <p>
                    The catalog page you are looking for does not exist or may
                    have moved.
                  </p>
                  <Link to="/" className="btn btn-primary">
                    Return to Catalog
                  </Link>
                </div>
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Athenaeum Public Library &bull; Patron Catalog</span>
          <span>Powered by NestJS &amp; React</span>
        </div>
      </footer>
    </div>
  );
}
