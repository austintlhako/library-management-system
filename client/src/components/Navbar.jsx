import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function readAuthState() {
  const token = localStorage.getItem('token');
  let user = null;
  try {
    const rawUser = localStorage.getItem('user');
    user = rawUser ? JSON.parse(rawUser) : null;
  } catch {
    user = null;
  }
  return { token, user };
}

export default function Navbar() {
  const navigate = useNavigate();
  const { count } = useReadingList();
  const [auth, setAuth] = useState(readAuthState);

  useEffect(() => {
    const syncAuth = () => setAuth(readAuthState());
    window.addEventListener('auth-change', syncAuth);
    window.addEventListener('storage', syncAuth);

    return () => {
      window.removeEventListener('auth-change', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  };

  return (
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
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            Catalog
          </NavLink>

          <NavLink
            to="/spaces"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
          >
            Book Space
          </NavLink>

          <NavLink
            to="/reading-list"
            className={({ isActive }) =>
              `nav-link nav-reading-list ${isActive ? 'nav-link-active' : ''}`
            }
          >
            <span>Reading List</span>
            <span
              className="reading-count-badge"
              aria-label={`${count} books in reading list`}
            >
              {count}
            </span>
          </NavLink>

          <div className="nav-divider" aria-hidden="true" />

          {auth.token ? (
            <div className="nav-auth-group">
              {auth.user?.name && (
                <span className="nav-user-name">{auth.user.name}</span>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="nav-auth-group">
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'nav-link-active' : ''}`
                }
              >
                Sign In
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
