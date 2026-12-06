import { useState, useEffect, useCallback } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [selectedGenreId, setSelectedGenreId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [genres, setGenres] = useState([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresError, setGenresError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      setGenresLoading(true);
      setGenresError(null);
      try {
        const response = await fetch(`${API_URL}/genres`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('Failed to load genres');
        }
        const data = await response.json();
        setGenres(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        setGenresError('Genres unavailable');
      } finally {
        if (!controller.signal.aborted) {
          setGenresLoading(false);
        }
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearchQuery(value);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedGenreId('');
    setSearchQuery('');
  }, []);

  return (
    <div className="container page-home">
      <section className="hero-banner">
        <span className="hero-eyebrow">Public Collection</span>
        <h1>Explore the Library Catalog</h1>
        <p>
          Browse our collection by genre or search live across book titles and
          authors to inspect availability and edition details.
        </p>
      </section>

      <section className="controls-panel" aria-label="Catalog filters">
        <div className="controls-row">
          <SearchBar onSearch={handleSearch} initialValue={searchQuery} />

          <div className="genre-select-wrap">
            <label htmlFor="genre-select" className="sr-only">
              Filter by genre
            </label>
            <select
              id="genre-select"
              className="genre-select"
              value={selectedGenreId}
              onChange={(e) => setSelectedGenreId(e.target.value)}
              disabled={genresLoading}
              aria-label="Filter by genre"
            >
              <option value="">All Genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                  {typeof genre._count?.books === 'number'
                    ? ` (${genre._count.books})`
                    : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="genre-pills" role="group" aria-label="Genre filter">
          <button
            type="button"
            className={`genre-pill ${selectedGenreId === '' ? 'active' : ''}`}
            onClick={() => setSelectedGenreId('')}
          >
            All Genres
          </button>

          {genresLoading && (
            <span className="genres-status">Loading genres...</span>
          )}

          {genresError && !genresLoading && (
            <span className="genres-status genres-status-error">
              {genresError}
            </span>
          )}

          {genres.map((genre) => (
            <button
              key={genre.id}
              type="button"
              className={`genre-pill ${
                selectedGenreId === genre.id ? 'active' : ''
              }`}
              onClick={() => setSelectedGenreId(genre.id)}
            >
              {genre.name}
            </button>
          ))}
        </div>
      </section>

      <BookGrid
        genreId={selectedGenreId}
        search={searchQuery}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}
