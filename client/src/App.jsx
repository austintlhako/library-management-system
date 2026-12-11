import { Routes, Route, Link } from 'react-router-dom';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';

export default function App() {
  return (
    <ReadingListProvider>
      <div className="app-shell">
        <Navbar />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/spaces"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reading-list"
              element={
                <ProtectedRoute>
                  <ReadingListPage />
                </ProtectedRoute>
              }
            />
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
    </ReadingListProvider>
  );
}
