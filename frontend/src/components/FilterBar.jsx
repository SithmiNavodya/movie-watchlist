import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';

export default function FilterBar({
  filters,
  onChange,
  onClear,
  availableGenres = [],
  availableYears = [],
  resultCount,
}) {
  const hasActiveFilters = Boolean(
    filters.search || filters.genre || filters.year || filters.status || filters.minRating
  );

  const selectClasses =
    'w-full rounded-lg bg-background border border-surface-border px-3 py-2 text-sm text-text-main focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-colors';

  return (
    <div className="bg-surface border border-surface-border/70 rounded-xl p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search Input */}
        <div className="md:col-span-4 relative">
          <label htmlFor="filter-search" className="sr-only">
            Search movies by title
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="filter-search"
            type="text"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search by title..."
            className="w-full rounded-lg bg-background border border-surface-border pl-9 pr-8 py-2 text-sm text-text-main placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-colors"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange('search', '')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-text-main"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Genre Filter */}
        <div className="md:col-span-2">
          <label htmlFor="filter-genre" className="sr-only">
            Filter by genre
          </label>
          <select
            id="filter-genre"
            value={filters.genre}
            onChange={(e) => onChange('genre', e.target.value)}
            className={selectClasses}
          >
            <option value="">All genres</option>
            {availableGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        {/* Year Filter */}
        <div className="md:col-span-2">
          <label htmlFor="filter-year" className="sr-only">
            Filter by release year
          </label>
          <select
            id="filter-year"
            value={filters.year}
            onChange={(e) => onChange('year', e.target.value)}
            className={selectClasses}
          >
            <option value="">All years</option>
            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="md:col-span-2">
          <label htmlFor="filter-status" className="sr-only">
            Filter by watch status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => onChange('status', e.target.value)}
            className={selectClasses}
          >
            <option value="">All statuses</option>
            <option value="PLANNED">Planned</option>
            <option value="WATCHING">Watching</option>
            <option value="WATCHED">Watched</option>
          </select>
        </div>

        {/* Minimum Rating Filter */}
        <div className="md:col-span-2">
          <label htmlFor="filter-rating" className="sr-only">
            Filter by minimum rating
          </label>
          <select
            id="filter-rating"
            value={filters.minRating}
            onChange={(e) => onChange('minRating', e.target.value)}
            className={selectClasses}
          >
            <option value="">Any rating</option>
            <option value="9">9+ stars</option>
            <option value="8">8+ stars</option>
            <option value="7">7+ stars</option>
            <option value="6">6+ stars</option>
            <option value="5">5+ stars</option>
          </select>
        </div>
      </div>

      {/* Footer Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          Showing <strong className="text-text-main">{resultCount}</strong>{' '}
          {resultCount === 1 ? 'movie' : 'movies'}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
