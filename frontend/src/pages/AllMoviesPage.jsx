import { useCallback, useEffect, useState } from 'react';
import { Film, Search } from 'lucide-react';
import { deleteMovie, extractErrorMessage, getMovies, updateMovie } from '../api/moviesApi';
import FilterBar from '../components/FilterBar';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';

const INITIAL_FILTERS = {
  search: '',
  genre: '',
  year: '',
  status: '',
  minRating: '',
};

export default function AllMoviesPage({ refreshKey, onAddMovie, onEditMovie }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [movies, setMovies] = useState([]);
  const [availableGenres, setAvailableGenres] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  // Debounce search query so typing feels smooth
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  // Load distinct genres and years from full collection for filter dropdowns
  const loadFilterOptions = useCallback(async () => {
    try {
      const all = await getMovies();
      const genres = Array.from(
        new Set(all.map((m) => (m.genre || '').trim()).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b));
      const years = Array.from(
        new Set(all.map((m) => m.releaseYear).filter((y) => typeof y === 'number'))
      ).sort((a, b) => b - a);
      setAvailableGenres(genres);
      setAvailableYears(years);
    } catch {
      // Main fetch handles visible error reporting
    }
  }, []);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMovies({
        search: debouncedSearch,
        genre: filters.genre,
        year: filters.year,
        status: filters.status,
        minRating: filters.minRating,
      });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load movies.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.genre, filters.year, filters.status, filters.minRating]);

  useEffect(() => {
    loadFilterOptions();
  }, [loadFilterOptions, refreshKey]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies, refreshKey]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
  };

  const handleToggleFavorite = async (movie) => {
    setActionError('');
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update favorite status.'));
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from your collection?`)) return;
    setActionError('');
    try {
      await deleteMovie(movie.id);
      await Promise.all([loadMovies(), loadFilterOptions()]);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to delete movie.'));
    }
  };

  const hasActiveFilters = Boolean(
    debouncedSearch || filters.genre || filters.year || filters.status || filters.minRating
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
          All movies
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Search your personal collection and filter by genre, release year, status, or rating.
        </p>
      </div>

      <FilterBar
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
        availableGenres={availableGenres}
        availableYears={availableYears}
        resultCount={movies.length}
      />

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-950/60 border border-red-500/40 text-sm text-red-200"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading movies..." />
      ) : error ? (
        <ErrorState title="Could not load movies" message={error} onRetry={loadMovies} />
      ) : movies.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={Search}
            title="No matching movies"
            description="Try adjusting your search query or clearing some filters to see more titles."
            actionLabel="Clear filters"
            onAction={handleClearFilters}
          />
        ) : (
          <EmptyState
            icon={Film}
            title="No movies added yet"
            description="Start organizing your watchlist by adding your first movie."
            actionLabel="+ Add movie"
            onAction={onAddMovie}
          />
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onToggleFavorite={handleToggleFavorite}
              onEdit={onEditMovie}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
