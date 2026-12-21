import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CheckCircle2, Clock, Film, Heart, Star } from 'lucide-react';
import { extractErrorMessage, getStatistics } from '../api/moviesApi';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';

const CHART_COLORS = [
  '#E50914',
  '#38BDF8',
  '#FACC15',
  '#34D399',
  '#A78BFA',
  '#FB923C',
  '#F472B6',
  '#2DD4BF',
];

const STATUS_COLORS = {
  WATCHED: 'bg-emerald-500',
  WATCHING: 'bg-amber-400',
  PLANNED: 'bg-sky-400',
};

function ChartTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  return (
    <div className="bg-background border border-surface-border rounded-lg px-3 py-2 shadow-xl text-xs">
      {label !== undefined && label !== '' && (
        <p className="font-semibold text-text-main mb-1">{label}</p>
      )}
      <p className="text-slate-300">
        {item.name}: <strong className="text-text-main">{item.value}{suffix}</strong>
      </p>
    </div>
  );
}

export default function StatisticsPage({ refreshKey, onAddMovie }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStatistics();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load viewing statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshKey]);

  if (loading) {
    return <LoadingState label="Calculating viewing statistics..." />;
  }

  if (error) {
    return <ErrorState title="Could not load statistics" message={error} onRetry={loadStats} />;
  }

  const summary = stats?.summary || {
    totalMovies: 0,
    watchedCount: 0,
    plannedCount: 0,
    watchingCount: 0,
    watchlistCount: 0,
    favoritesCount: 0,
    ratedCount: 0,
    averageRating: 0,
    totalWatchTimeMinutes: 0,
    totalWatchTimeFormatted: '0h 0m',
  };

  if (summary.totalMovies === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
            Statistics
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Visual insights into your genres, viewing activity, ratings, and watch time.
          </p>
        </div>

        <EmptyState
          icon={BarChart3}
          title="No statistics available yet"
          description="Add movies, mark titles as watched, and record ratings to unlock charts and viewing insights."
          actionLabel="+ Add your first movie"
          onAction={onAddMovie}
        />
      </div>
    );
  }

  const genreDistribution = stats?.genreDistribution || [];
  const viewingActivity = stats?.viewingActivity || [];
  const ratingDistribution = stats?.ratingDistribution || [];
  const statusDistribution = stats?.statusDistribution || [];

  const completionPct =
    summary.totalMovies > 0
      ? Math.round((summary.watchedCount / summary.totalMovies) * 100)
      : 0;

  const kpiCards = [
    {
      label: 'Total movies',
      value: summary.totalMovies,
      sub: `${summary.watchlistCount} in watchlist`,
      icon: Film,
      accent: 'text-slate-200',
    },
    {
      label: 'Watched',
      value: summary.watchedCount,
      sub: `${completionPct}% of collection`,
      icon: CheckCircle2,
      accent: 'text-emerald-400',
    },
    {
      label: 'Average rating',
      value: summary.averageRating > 0 ? `${summary.averageRating} / 10` : '—',
      sub:
        summary.ratedCount > 0
          ? `Across ${summary.ratedCount} rated ${summary.ratedCount === 1 ? 'movie' : 'movies'}`
          : 'No ratings yet',
      icon: Star,
      accent: 'text-rating',
    },
    {
      label: 'Total watch time',
      value: summary.totalWatchTimeFormatted,
      sub: `${summary.totalWatchTimeMinutes.toLocaleString()} minutes watched`,
      icon: Clock,
      accent: 'text-sky-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
            Statistics
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Genre preferences, monthly viewing activity, ratings breakdown, and total watch time.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface border border-surface-border text-xs text-slate-300">
          <Heart className="w-3.5 h-3.5 fill-primary text-primary" aria-hidden="true" />
          <span>
            <strong className="text-text-main">{summary.favoritesCount}</strong>{' '}
            {summary.favoritesCount === 1 ? 'favorite' : 'favorites'}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <section
        aria-label="Key viewing statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {kpiCards.map(({ label, value, sub, icon: Icon, accent }) => (
          <div
            key={label}
            className="bg-surface border border-surface-border/70 rounded-xl p-5 flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
              <p className="text-3xl font-bold text-text-main mt-2">{value}</p>
              <p className="text-xs text-slate-400 mt-1">{sub}</p>
            </div>
            <div className={`p-2.5 rounded-lg bg-background/70 ${accent}`}>
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        ))}
      </section>

      {/* Primary Charts Grid: Genre Distribution + Viewing Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Genre Distribution */}
        <section className="bg-surface border border-surface-border/70 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-text-main">Genre distribution</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Breakdown of movies in your collection by genre.
            </p>
          </div>

          {genreDistribution.length === 0 ? (
            <p className="text-sm text-slate-400 py-12 text-center">No genre data available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center">
              <div className="sm:col-span-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genreDistribution}
                      dataKey="count"
                      nameKey="genre"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {genreDistribution.map((entry, idx) => (
                        <Cell
                          key={entry.genre}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="bg-background border border-surface-border rounded-lg px-3 py-2 shadow-xl text-xs">
                            <p className="font-semibold text-text-main">{d.genre}</p>
                            <p className="text-slate-300 mt-0.5">
                              {d.count} {d.count === 1 ? 'movie' : 'movies'} ({d.percentage}%)
                            </p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="sm:col-span-2 space-y-2 max-h-64 overflow-y-auto pr-1">
                {genreDistribution.map((entry, idx) => (
                  <li
                    key={entry.genre}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                      />
                      <span className="text-slate-200 truncate">{entry.genre}</span>
                    </span>
                    <span className="text-slate-400 shrink-0">
                      <strong className="text-text-main">{entry.count}</strong> ({entry.percentage}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Viewing Activity Over Time */}
        <section className="bg-surface border border-surface-border/70 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-text-main">Viewing activity over time</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Completed movies grouped by completion month.
            </p>
          </div>

          {viewingActivity.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm text-slate-300 font-medium">No viewing history yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Mark movies as watched with a completion date to track your monthly activity.
              </p>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={viewingActivity} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E50914" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#E50914" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={{ stroke: '#334155' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip suffix=" watched" />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Movies"
                    stroke="#E50914"
                    strokeWidth={2.5}
                    fill="url(#activityFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Secondary Row: Rating Distribution + Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rating Distribution */}
        <section className="lg:col-span-2 bg-surface border border-surface-border/70 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-text-main">Rating distribution</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              How your personal 1–10 ratings are spread across your collection.
            </p>
          </div>

          {summary.ratedCount === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm text-slate-300 font-medium">No rated movies yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Rate movies from 1 to 10 to see your score distribution here.
              </p>
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ratingDistribution} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis
                    dataKey="rating"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                    axisLine={{ stroke: '#334155' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div className="bg-background border border-surface-border rounded-lg px-3 py-2 shadow-xl text-xs">
                          <p className="font-semibold text-rating">Rating {label} / 10</p>
                          <p className="text-slate-300 mt-0.5">
                            {payload[0].value}{' '}
                            {payload[0].value === 1 ? 'movie' : 'movies'}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="count" name="Movies" fill="#FACC15" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Status Breakdown */}
        <section className="bg-surface border border-surface-border/70 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-text-main">Watch status breakdown</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Distribution of planned, watching, and watched titles.
            </p>
          </div>

          <div className="space-y-4">
            {statusDistribution.map((item) => {
              const pct =
                summary.totalMovies > 0
                  ? Math.round((item.count / summary.totalMovies) * 100)
                  : 0;
              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{item.label}</span>
                    <span className="text-slate-400">
                      <strong className="text-text-main">{item.count}</strong> ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-background overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        STATUS_COLORS[item.status] || 'bg-primary'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
