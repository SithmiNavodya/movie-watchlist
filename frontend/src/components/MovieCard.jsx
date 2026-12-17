import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Film, Heart, Pencil, Star, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

const FALLBACK_GRADIENTS = [
  'from-slate-700 via-slate-800 to-slate-900',
  'from-rose-950 via-slate-800 to-slate-900',
  'from-emerald-950 via-slate-800 to-slate-900',
  'from-indigo-950 via-slate-800 to-slate-900',
  'from-amber-950 via-slate-800 to-slate-900',
  'from-cyan-950 via-slate-800 to-slate-900',
];

function getGradientForTitle(title = '') {
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) % FALLBACK_GRADIENTS.length;
  }
  return FALLBACK_GRADIENTS[Math.abs(hash) % FALLBACK_GRADIENTS.length];
}

export default function MovieCard({
  movie,
  onToggleFavorite,
  onEdit,
  onDelete,
  footer,
}) {
  const [imgError, setImgError] = useState(false);
  const showPoster = Boolean(movie.posterUrl) && !imgError;
  const gradient = getGradientForTitle(movie.title);

  return (
    <article className="group bg-surface border border-surface-border/70 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:border-slate-500/80 hover:shadow-xl hover:shadow-black/30">
      {/* Poster Area */}
      <div className="relative aspect-[3/4] bg-background overflow-hidden">
        <Link to={`/movies/${movie.id}`} className="block w-full h-full">
          {showPoster ? (
            <img
              src={movie.posterUrl}
              alt={`${movie.title} poster`}
              onError={() => setImgError(true)}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-6 text-center`}
            >
              <div className="w-14 h-14 rounded-full border border-white/25 bg-white/5 flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110">
                <Film className="w-6 h-6 text-white/80" aria-hidden="true" />
              </div>
              <span className="text-xs uppercase tracking-widest text-slate-300/80 font-medium">
                {movie.genre || 'Movie'}
              </span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
        </Link>

        {/* Status Badge */}
        <div className="absolute top-3 left-3 z-10">
          <StatusBadge status={movie.status} />
        </div>

        {/* Favorite Button */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(movie);
            }}
            aria-label={movie.isFavorite ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`}
            aria-pressed={Boolean(movie.isFavorite)}
            className="absolute top-3 right-3 z-10 p-2 rounded-full bg-background/80 backdrop-blur border border-white/10 text-slate-200 hover:bg-background transition-colors"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                movie.isFavorite ? 'fill-primary text-primary' : 'text-slate-300 hover:text-white'
              }`}
              aria-hidden="true"
            />
          </button>
        )}

        {/* Rating Badge on Poster */}
        {movie.rating !== null && movie.rating !== undefined && (
          <div className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-background/85 backdrop-blur border border-white/10 text-xs font-semibold text-rating">
            <Star className="w-3.5 h-3.5 fill-rating text-rating" aria-hidden="true" />
            <span>{movie.rating}/10</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex-1">
          <Link
            to={`/movies/${movie.id}`}
            className="block text-base font-semibold text-text-main hover:text-primary transition-colors line-clamp-1"
            title={movie.title}
          >
            {movie.title}
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
            {movie.genre && <span className="text-slate-300 font-medium">{movie.genre}</span>}
            {movie.releaseYear && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" aria-hidden="true" />
                {movie.releaseYear}
              </span>
            )}
            {movie.duration && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" aria-hidden="true" />
                {movie.duration}m
              </span>
            )}
          </div>

          {movie.watchedDate && movie.status === 'WATCHED' && (
            <p className="mt-2 text-xs text-emerald-300/90">
              Watched on {movie.watchedDate.slice(0, 10)}
            </p>
          )}
        </div>

        {/* Optional Custom Footer */}
        {footer && <div className="mt-3 pt-3 border-t border-surface-border/60">{footer}</div>}

        {/* Quick Actions */}
        {(onEdit || onDelete) && (
          <div className="mt-3 pt-3 border-t border-surface-border/60 flex items-center justify-between gap-2">
            <Link
              to={`/movies/${movie.id}`}
              className="text-xs font-medium text-slate-300 hover:text-text-main transition-colors"
            >
              View details →
            </Link>
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(movie)}
                  aria-label={`Edit ${movie.title}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-text-main hover:bg-background/60 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(movie)}
                  aria-label={`Delete ${movie.title}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
