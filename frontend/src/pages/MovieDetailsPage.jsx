import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Film,
  Heart,
  Loader2,
  Pencil,
  Save,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import {
  deleteMovie,
  extractErrorMessage,
  getMovieById,
  updateMovie,
} from '../api/moviesApi';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';

const STATUS_OPTIONS = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'WATCHING', label: 'Watching' },
  { value: 'WATCHED', label: 'Watched' },
];

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function MovieDetailsPage({ refreshKey, onEditMovie }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  // Interactive workflow states
  const [ratingInput, setRatingInput] = useState(null);
  const [reviewInput, setReviewInput] = useState('');
  const [watchedDateInput, setWatchedDateInput] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [savingMeta, setSavingMeta] = useState(false);
  const [actionError, setActionError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  const loadMovie = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);
    setImgError(false);
    try {
      const data = await getMovieById(id);
      setMovie(data);
      setRatingInput(data.rating ?? null);
      setReviewInput(data.review || '');
      setWatchedDateInput(data.watchedDate ? data.watchedDate.slice(0, 10) : '');
    } catch (err) {
      if (err?.response?.status === 404) {
        setNotFound(true);
      } else {
        setError(extractErrorMessage(err, 'Failed to load movie details.'));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMovie();
  }, [loadMovie, refreshKey]);

  const showSavedBanner = (msg) => {
    setSaveSuccess(msg);
    setTimeout(() => setSaveSuccess(''), 3000);
  };

  const handleStatusChange = async (nextStatus) => {
    if (!movie || movie.status === nextStatus) return;
    setSavingMeta(true);
    setActionError('');
    try {
      const payload = { status: nextStatus };
      if (nextStatus === 'WATCHED' && !movie.watchedDate) {
        payload.watchedDate = new Date().toISOString().slice(0, 10);
      }
      const updated = await updateMovie(movie.id, payload);
      setMovie(updated);
      setWatchedDateInput(updated.watchedDate ? updated.watchedDate.slice(0, 10) : '');
      showSavedBanner(`Status updated to ${nextStatus.toLowerCase()}.`);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update status.'));
    } finally {
      setSavingMeta(false);
    }
  };

  const handleWatchedDateChange = async (nextDate) => {
    setWatchedDateInput(nextDate);
    if (!movie) return;
    setSavingMeta(true);
    setActionError('');
    try {
      const updated = await updateMovie(movie.id, {
        watchedDate: nextDate || null,
      });
      setMovie(updated);
      showSavedBanner('Watched date updated.');
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update watched date.'));
    } finally {
      setSavingMeta(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!movie) return;
    setSavingMeta(true);
    setActionError('');
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovie(updated);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update favorite status.'));
    } finally {
      setSavingMeta(false);
    }
  };

  const handleSaveRatingAndReview = async (e) => {
    e.preventDefault();
    if (!movie) return;
    setSavingReview(true);
    setActionError('');
    try {
      const updated = await updateMovie(movie.id, {
        rating: ratingInput,
        review: reviewInput.trim(),
      });
      setMovie(updated);
      setRatingInput(updated.rating ?? null);
      setReviewInput(updated.review || '');
      showSavedBanner('Rating and review saved.');
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to save rating and review.'));
    } finally {
      setSavingReview(false);
    }
  };

  const handleDelete = async () => {
    if (!movie) return;
    if (!window.confirm(`Delete "${movie.title}" permanently from your collection?`)) return;
    setActionError('');
    try {
      await deleteMovie(movie.id);
      navigate('/movies');
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to delete movie.'));
    }
  };

  if (loading) {
    return <LoadingState label="Loading movie details..." />;
  }

  if (notFound) {
    return (
      <EmptyState
        icon={Film}
        title="Movie not found"
        description="This movie record does not exist or may have been deleted."
        actionLabel="Back to all movies"
        onAction={() => navigate('/movies')}
      />
    );
  }

  if (error) {
    return <ErrorState title="Could not load movie" message={error} onRetry={loadMovie} />;
  }

  const showPoster = Boolean(movie.posterUrl) && !imgError;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-text-main transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to movies
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={savingMeta}
            onClick={handleToggleFavorite}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
              movie.isFavorite
                ? 'bg-primary/15 border-primary/40 text-primary'
                : 'bg-surface border-surface-border text-slate-300 hover:text-text-main hover:bg-surface-hover'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${movie.isFavorite ? 'fill-primary text-primary' : ''}`}
              aria-hidden="true"
            />
            <span>{movie.isFavorite ? 'Favorited' : 'Favorite'}</span>
          </button>

          <button
            type="button"
            onClick={() => onEditMovie(movie)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface hover:bg-surface-hover border border-surface-border text-sm font-medium text-text-main transition-colors"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-950/50 hover:bg-red-900/60 border border-red-500/30 text-sm font-medium text-red-300 transition-colors"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-950/60 border border-red-500/40 text-sm text-red-200"
        >
          {actionError}
        </div>
      )}

      {saveSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 p-3.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-sm text-emerald-200"
        >
          <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Poster & Watch Status */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-surface border border-surface-border/70 rounded-2xl overflow-hidden shadow-lg">
            <div className="aspect-[2/3] bg-background relative">
              {showPoster ? (
                <img
                  src={movie.posterUrl}
                  alt={`${movie.title} poster`}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-16 h-16 rounded-full border border-white/25 bg-white/5 flex items-center justify-center mb-3">
                    <Film className="w-7 h-7 text-white/80" aria-hidden="true" />
                  </div>
                  <span className="text-xs uppercase tracking-widest text-slate-300 font-medium">
                    {movie.genre || 'Movie'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Watch Status Workflow Card */}
          <div className="bg-surface border border-surface-border/70 rounded-xl p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Watch status
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((opt) => {
                const active = movie.status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={savingMeta}
                    onClick={() => handleStatusChange(opt.value)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-primary border-primary text-white'
                        : 'bg-background border-surface-border text-slate-300 hover:text-text-main hover:border-slate-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="detail-watched-date"
                className="block text-xs font-medium text-slate-400 mb-1.5"
              >
                Completion date
              </label>
              <input
                id="detail-watched-date"
                type="date"
                value={watchedDateInput}
                disabled={savingMeta}
                onChange={(e) => handleWatchedDateChange(e.target.value)}
                className="w-full rounded-lg bg-background border border-surface-border px-3 py-2 text-sm text-text-main focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Metadata + Rating & Review */}
        <div className="lg:col-span-8 space-y-6">
          {/* Movie Info Card */}
          <section className="bg-surface border border-surface-border/70 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
                  {movie.title}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={movie.status} size="md" />
                  {movie.genre && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-background border border-surface-border text-slate-300">
                      {movie.genre}
                    </span>
                  )}
                  {movie.rating !== null && movie.rating !== undefined && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rating/15 border border-rating/30 text-rating">
                      <Star className="w-3.5 h-3.5 fill-rating text-rating" aria-hidden="true" />
                      {movie.rating} / 10
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Metadata Grid */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-surface-border/60 text-sm">
              <div>
                <dt className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  Release year
                </dt>
                <dd className="font-medium text-text-main mt-1">{movie.releaseYear || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  Runtime
                </dt>
                <dd className="font-medium text-text-main mt-1">
                  {movie.duration ? `${movie.duration} min` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 flex items-center gap-1">
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  Director
                </dt>
                <dd className="font-medium text-text-main mt-1">{movie.director || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Added on
                </dt>
                <dd className="font-medium text-text-main mt-1">{formatDate(movie.addedDate)}</dd>
              </div>
            </dl>

            {/* Description */}
            <div className="pt-4 border-t border-surface-border/60">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Synopsis
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {movie.description || 'No description added for this movie yet.'}
              </p>
            </div>
          </section>

          {/* Rating & Review Editor Card */}
          <section className="bg-surface border border-surface-border/70 rounded-2xl p-6">
            <form onSubmit={handleSaveRatingAndReview} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-text-main">Personal rating & review</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Rate this movie from 1 to 10 and record your personal thoughts.
                  </p>
                </div>
                {ratingInput !== null && (
                  <button
                    type="button"
                    onClick={() => setRatingInput(null)}
                    className="text-xs text-slate-400 hover:text-text-main underline"
                  >
                    Clear rating
                  </button>
                )}
              </div>

              {/* Interactive 1-10 Rating Picker */}
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">
                  Your rating {ratingInput ? `(${ratingInput} / 10)` : '(Unrated)'}
                </span>
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Movie rating 1 to 10">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                    const selected = ratingInput !== null && Math.round(ratingInput) >= score;
                    const exact = ratingInput === score;
                    return (
                      <button
                        key={score}
                        type="button"
                        role="radio"
                        aria-checked={exact}
                        onClick={() => setRatingInput(score)}
                        className={`w-10 h-10 rounded-lg border text-sm font-semibold flex items-center justify-center gap-0.5 transition-colors ${
                          exact
                            ? 'bg-rating text-background border-rating'
                            : selected
                            ? 'bg-rating/20 text-rating border-rating/40 hover:bg-rating/30'
                            : 'bg-background text-slate-300 border-surface-border hover:border-slate-500 hover:text-text-main'
                        }`}
                      >
                        {score}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Review Textarea */}
              <div>
                <label
                  htmlFor="detail-review"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Personal review
                </label>
                <textarea
                  id="detail-review"
                  rows={4}
                  value={reviewInput}
                  onChange={(e) => setReviewInput(e.target.value)}
                  placeholder="What did you like or dislike? Would you rewatch or recommend it?"
                  className="w-full rounded-lg bg-background border border-surface-border px-3.5 py-2.5 text-sm text-text-main placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingReview}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-sm font-semibold text-white transition-colors disabled:opacity-60"
                >
                  {savingReview ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{savingReview ? 'Saving...' : 'Save rating & review'}</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
