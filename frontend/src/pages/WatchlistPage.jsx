import { useCallback, useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, PlayCircle } from 'lucide-react';
import { deleteMovie, extractErrorMessage, getMovies, updateMovie } from '../api/moviesApi';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';

export default function WatchlistPage({ refreshKey, onAddMovie, onEditMovie }) {
  const [plannedMovies, setPlannedMovies] = useState([]);
  const [watchingMovies, setWatchingMovies] = useState([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadWatchlist = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [watching, planned] = await Promise.all([
        getMovies({ status: 'WATCHING' }),
        getMovies({ status: 'PLANNED' }),
      ]);
      setWatchingMovies(watching);
      setPlannedMovies(planned);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load watchlist.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist, refreshKey]);

  const handleStatusChange = async (movie, nextStatus) => {
    setBusyId(movie.id);
    setActionError('');
    try {
      await updateMovie(movie.id, { status: nextStatus });
      await loadWatchlist();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update movie status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFavorite = async (movie) => {
    setActionError('');
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setWatchingMovies((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setPlannedMovies((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update favorite status.'));
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from your collection?`)) return;
    setActionError('');
    try {
      await deleteMovie(movie.id);
      await loadWatchlist();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to delete movie.'));
    }
  };

  const allWatchlist = [...watchingMovies, ...plannedMovies];
  const visibleMovies =
    activeTab === 'WATCHING'
      ? watchingMovies
      : activeTab === 'PLANNED'
      ? plannedMovies
      : allWatchlist;

  const tabs = [
    { key: 'ALL', label: 'All', count: allWatchlist.length },
    { key: 'WATCHING', label: 'Watching', count: watchingMovies.length },
    { key: 'PLANNED', label: 'Planned', count: plannedMovies.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
            Watchlist
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Movies you plan to watch or are currently watching.
          </p>
        </div>

        {/* Sub-filter Tabs */}
        <div className="inline-flex rounded-lg bg-surface border border-surface-border p-1 self-start sm:self-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-slate-300 hover:text-text-main'
              }`}
            >
              {tab.label}{' '}
              <span className={activeTab === tab.key ? 'text-white/85' : 'text-slate-400'}>
                ({tab.count})
              </span>
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-950/60 border border-red-500/40 text-sm text-red-200"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading watchlist..." />
      ) : error ? (
        <ErrorState title="Could not load watchlist" message={error} onRetry={loadWatchlist} />
      ) : visibleMovies.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={
            activeTab === 'WATCHING'
              ? 'No movies currently watching'
              : activeTab === 'PLANNED'
              ? 'No planned movies'
              : 'Your watchlist is empty'
          }
          description="Add movies you want to watch next and track your progress from planned to watched."
          actionLabel="+ Add movie"
          onAction={onAddMovie}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onToggleFavorite={handleToggleFavorite}
              onEdit={onEditMovie}
              onDelete={handleDelete}
              footer={
                <div className="flex flex-wrap gap-2">
                  {movie.status === 'PLANNED' && (
                    <button
                      type="button"
                      disabled={busyId === movie.id}
                      onClick={() => handleStatusChange(movie, 'WATCHING')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-xs font-medium text-amber-300 transition-colors disabled:opacity-50"
                    >
                      <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Start watching
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === movie.id}
                    onClick={() => handleStatusChange(movie, 'WATCHED')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-medium text-emerald-300 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Mark watched
                  </button>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
