import { useEffect, useState } from 'react';
import { AlertCircle, Heart, Loader2, Star, X } from 'lucide-react';
import { createMovie, extractErrorMessage, updateMovie } from '../api/moviesApi';

const GENRE_SUGGESTIONS = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
];

const EMPTY_FORM = {
  title: '',
  releaseYear: '',
  genre: '',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  rating: '',
  review: '',
  isFavorite: false,
  watchedDate: '',
};

function movieToFormState(movie) {
  if (!movie) return { ...EMPTY_FORM };
  return {
    title: movie.title || '',
    releaseYear: movie.releaseYear ?? '',
    genre: movie.genre || '',
    duration: movie.duration ?? '',
    director: movie.director || '',
    posterUrl: movie.posterUrl || '',
    description: movie.description || '',
    status: movie.status || 'PLANNED',
    rating: movie.rating ?? '',
    review: movie.review || '',
    isFavorite: Boolean(movie.isFavorite),
    watchedDate: movie.watchedDate ? movie.watchedDate.slice(0, 10) : '',
  };
}

function validateForm(values) {
  const errors = {};
  if (!values.title.trim()) {
    errors.title = 'Movie title is required.';
  }

  if (values.releaseYear !== '') {
    const year = Number(values.releaseYear);
    const maxYear = new Date().getFullYear() + 5;
    if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
      errors.releaseYear = `Enter a valid year between 1888 and ${maxYear}.`;
    }
  }

  if (values.duration !== '') {
    const dur = Number(values.duration);
    if (!Number.isInteger(dur) || dur <= 0 || dur > 1500) {
      errors.duration = 'Duration must be a whole number between 1 and 1500 minutes.';
    }
  }

  if (values.posterUrl.trim()) {
    try {
      const parsed = new URL(values.posterUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.posterUrl = 'Poster URL must start with http:// or https://.';
      }
    } catch {
      errors.posterUrl = 'Enter a valid URL (http:// or https://).';
    }
  }

  if (!['PLANNED', 'WATCHING', 'WATCHED'].includes(values.status)) {
    errors.status = 'Select a valid status.';
  }

  if (values.rating !== '') {
    const rating = Number(values.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 10) {
      errors.rating = 'Rating must be between 1 and 10.';
    }
  }

  return errors;
}

export default function MovieFormModal({ isOpen, initialMovie = null, onClose, onSaved }) {
  const isEditing = Boolean(initialMovie);
  const [form, setForm] = useState(() => movieToFormState(initialMovie));
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(movieToFormState(initialMovie));
      setFieldErrors({});
      setApiError('');
    }
  }, [isOpen, initialMovie]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      };
      if (name === 'status' && value === 'WATCHED' && !prev.watchedDate) {
        next.watchedDate = new Date().toISOString().slice(0, 10);
      }
      return next;
    });
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const payload = {
      title: form.title.trim(),
      releaseYear: form.releaseYear === '' ? null : Number(form.releaseYear),
      genre: form.genre.trim(),
      duration: form.duration === '' ? null : Number(form.duration),
      director: form.director.trim(),
      posterUrl: form.posterUrl.trim(),
      description: form.description.trim(),
      status: form.status,
      rating: form.rating === '' ? null : Number(form.rating),
      review: form.review.trim(),
      isFavorite: Boolean(form.isFavorite),
      watchedDate: form.watchedDate ? form.watchedDate : null,
    };

    setSubmitting(true);
    setApiError('');

    try {
      const saved = isEditing
        ? await updateMovie(initialMovie.id, payload)
        : await createMovie(payload);
      if (onSaved) onSaved(saved, isEditing);
      onClose();
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Failed to save movie.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClasses = (hasError) =>
    `w-full rounded-lg bg-background border px-3 py-2 text-sm text-text-main placeholder-slate-500 focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? 'border-red-500 focus:ring-red-500/40'
        : 'border-surface-border focus:border-primary focus:ring-primary/30'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-form-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="bg-surface border border-surface-border rounded-2xl w-full max-w-2xl shadow-2xl my-auto max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border/70 shrink-0">
          <div>
            <h2 id="movie-form-modal-title" className="text-lg font-bold text-text-main">
              {isEditing ? 'Edit movie' : 'Add new movie'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEditing
                ? 'Update movie details, watch status, rating, or personal review.'
                : 'Enter movie details to add it to your personal collection.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-400 hover:text-text-main hover:bg-background/60 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="p-6 overflow-y-auto space-y-5">
          {apiError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/60 border border-red-500/40 text-sm text-red-200"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Title & Release Year */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="movie-title" className="block text-xs font-medium text-slate-300 mb-1.5">
                Title <span className="text-primary">*</span>
              </label>
              <input
                id="movie-title"
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Space Journey"
                className={inputClasses(fieldErrors.title)}
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="movie-year" className="block text-xs font-medium text-slate-300 mb-1.5">
                Release year
              </label>
              <input
                id="movie-year"
                name="releaseYear"
                type="number"
                min="1888"
                max={new Date().getFullYear() + 5}
                value={form.releaseYear}
                onChange={handleChange}
                placeholder="2024"
                className={inputClasses(fieldErrors.releaseYear)}
              />
              {fieldErrors.releaseYear && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.releaseYear}</p>
              )}
            </div>
          </div>

          {/* Genre, Duration, Director */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="movie-genre" className="block text-xs font-medium text-slate-300 mb-1.5">
                Genre
              </label>
              <input
                id="movie-genre"
                name="genre"
                type="text"
                list="genre-suggestions"
                value={form.genre}
                onChange={handleChange}
                placeholder="e.g. Sci-Fi"
                className={inputClasses(fieldErrors.genre)}
              />
              <datalist id="genre-suggestions">
                {GENRE_SUGGESTIONS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="movie-duration" className="block text-xs font-medium text-slate-300 mb-1.5">
                Duration (minutes)
              </label>
              <input
                id="movie-duration"
                name="duration"
                type="number"
                min="1"
                max="1500"
                value={form.duration}
                onChange={handleChange}
                placeholder="132"
                className={inputClasses(fieldErrors.duration)}
              />
              {fieldErrors.duration && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.duration}</p>
              )}
            </div>

            <div>
              <label htmlFor="movie-director" className="block text-xs font-medium text-slate-300 mb-1.5">
                Director
              </label>
              <input
                id="movie-director"
                name="director"
                type="text"
                value={form.director}
                onChange={handleChange}
                placeholder="Optional"
                className={inputClasses(fieldErrors.director)}
              />
            </div>
          </div>

          {/* Status, Watched Date, Rating */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="movie-status" className="block text-xs font-medium text-slate-300 mb-1.5">
                Watch status
              </label>
              <select
                id="movie-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClasses(fieldErrors.status)}
              >
                <option value="PLANNED">Planned</option>
                <option value="WATCHING">Watching</option>
                <option value="WATCHED">Watched</option>
              </select>
              {fieldErrors.status && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.status}</p>
              )}
            </div>

            <div>
              <label htmlFor="movie-watched-date" className="block text-xs font-medium text-slate-300 mb-1.5">
                Watched date
              </label>
              <input
                id="movie-watched-date"
                name="watchedDate"
                type="date"
                value={form.watchedDate}
                onChange={handleChange}
                className={inputClasses(fieldErrors.watchedDate)}
              />
            </div>

            <div>
              <label htmlFor="movie-rating" className="block text-xs font-medium text-slate-300 mb-1.5">
                Rating (1–10)
              </label>
              <div className="relative">
                <Star
                  className="w-4 h-4 text-rating absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="movie-rating"
                  name="rating"
                  type="number"
                  min="1"
                  max="10"
                  step="0.5"
                  value={form.rating}
                  onChange={handleChange}
                  placeholder="1 - 10"
                  className={`${inputClasses(fieldErrors.rating)} pl-9`}
                />
              </div>
              {fieldErrors.rating && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.rating}</p>
              )}
            </div>
          </div>

          {/* Poster URL */}
          <div>
            <label htmlFor="movie-poster" className="block text-xs font-medium text-slate-300 mb-1.5">
              Poster URL (optional)
            </label>
            <input
              id="movie-poster"
              name="posterUrl"
              type="url"
              value={form.posterUrl}
              onChange={handleChange}
              placeholder="https://example.com/poster.jpg"
              className={inputClasses(fieldErrors.posterUrl)}
            />
            {fieldErrors.posterUrl && (
              <p className="mt-1 text-xs text-red-400">{fieldErrors.posterUrl}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="movie-description" className="block text-xs font-medium text-slate-300 mb-1.5">
              Summary / Description
            </label>
            <textarea
              id="movie-description"
              name="description"
              rows={2}
              value={form.description}
              onChange={handleChange}
              placeholder="Short synopsis or notes about the movie..."
              className={inputClasses(fieldErrors.description)}
            />
          </div>

          {/* Personal Review */}
          <div>
            <label htmlFor="movie-review" className="block text-xs font-medium text-slate-300 mb-1.5">
              Personal review
            </label>
            <textarea
              id="movie-review"
              name="review"
              rows={3}
              value={form.review}
              onChange={handleChange}
              placeholder="Write your thoughts, favorite scenes, or review..."
              className={inputClasses(fieldErrors.review)}
            />
          </div>

          {/* Favorite Toggle */}
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="isFavorite"
              checked={form.isFavorite}
              onChange={handleChange}
              className="w-4 h-4 rounded border-surface-border bg-background text-primary focus:ring-primary/50"
            />
            <Heart
              className={`w-4 h-4 ${
                form.isFavorite ? 'fill-primary text-primary' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span className="text-sm text-slate-200">Mark as favorite</span>
          </label>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-surface-border/70 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-lg border border-surface-border text-sm font-medium text-slate-300 hover:text-text-main hover:bg-background/60 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-sm font-semibold text-white transition-colors disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? 'Saving...' : isEditing ? 'Save changes' : 'Add movie'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
