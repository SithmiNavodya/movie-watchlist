import { AlertCircle, Film, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Loading movies...' }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" aria-hidden="true" />
      <p className="text-sm text-slate-300">{label}</p>
    </div>
  );
}

export function ErrorState({
  title = 'Could not load data',
  message = 'An unexpected error occurred.',
  onRetry,
}) {
  return (
    <div
      className="bg-red-950/40 border border-red-500/30 rounded-xl p-6 text-center max-w-lg mx-auto my-8"
      role="alert"
    >
      <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-red-500/15 text-red-400 mb-3">
        <AlertCircle className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-text-main">{title}</h3>
      <p className="text-sm text-red-200/90 mt-1">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-sm font-medium text-text-main border border-surface-border transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  icon: Icon = Film,
  title = 'No movies found',
  description = 'Start building your personal collection by adding your first movie.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="bg-surface/60 border border-surface-border/70 rounded-xl p-10 text-center max-w-lg mx-auto my-8">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-background text-slate-400 mb-4">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-text-main">{title}</h3>
      <p className="text-sm text-slate-400 mt-1.5">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-sm font-semibold text-white transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
