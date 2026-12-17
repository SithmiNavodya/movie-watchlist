const storageService = require('./storageService');

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

function extractYearMonth(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return null;
  }
  const isoPrefix = dateStr.trim().match(/^(\d{4})-(\d{2})/);
  if (isoPrefix) {
    return {
      key: `${isoPrefix[1]}-${isoPrefix[2]}`,
      year: Number(isoPrefix[1]),
      monthIndex: Number(isoPrefix[2]) - 1,
    };
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const year = parsed.getUTCFullYear();
  const monthIndex = parsed.getUTCMonth();
  const monthStr = String(monthIndex + 1).padStart(2, '0');
  return {
    key: `${year}-${monthStr}`,
    year,
    monthIndex,
  };
}

function calculateStatistics(movies) {
  const totalMovies = movies.length;

  let watchedCount = 0;
  let plannedCount = 0;
  let watchingCount = 0;
  let favoritesCount = 0;
  let totalWatchTimeMinutes = 0;

  let ratingSum = 0;
  let ratedCount = 0;

  const genreMap = new Map();
  const activityMap = new Map();
  const ratingCounts = new Map();
  for (let r = 1; r <= 10; r += 1) {
    ratingCounts.set(r, 0);
  }

  for (const movie of movies) {
    if (movie.status === 'WATCHED') {
      watchedCount += 1;
      if (typeof movie.duration === 'number' && movie.duration > 0) {
        totalWatchTimeMinutes += movie.duration;
      }

      const ym = extractYearMonth(movie.watchedDate);
      if (ym && ym.monthIndex >= 0 && ym.monthIndex < 12) {
        const existing = activityMap.get(ym.key) || {
          month: ym.key,
          label: `${MONTH_NAMES[ym.monthIndex]} ${ym.year}`,
          count: 0,
          watchTimeMinutes: 0,
        };
        existing.count += 1;
        if (typeof movie.duration === 'number' && movie.duration > 0) {
          existing.watchTimeMinutes += movie.duration;
        }
        activityMap.set(ym.key, existing);
      }
    } else if (movie.status === 'WATCHING') {
      watchingCount += 1;
    } else {
      plannedCount += 1;
    }

    if (movie.isFavorite) {
      favoritesCount += 1;
    }

    if (typeof movie.rating === 'number' && Number.isFinite(movie.rating)) {
      ratingSum += movie.rating;
      ratedCount += 1;
      const bucket = Math.min(10, Math.max(1, Math.round(movie.rating)));
      ratingCounts.set(bucket, (ratingCounts.get(bucket) || 0) + 1);
    }

    const genreLabel =
      typeof movie.genre === 'string' && movie.genre.trim().length > 0
        ? movie.genre.trim()
        : 'Uncategorized';
    genreMap.set(genreLabel, (genreMap.get(genreLabel) || 0) + 1);
  }

  const watchlistCount = plannedCount + watchingCount;
  const averageRating = ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 10) / 10 : 0;
  const totalWatchTimeHours = Math.round((totalWatchTimeMinutes / 60) * 10) / 10;

  const genreDistribution = Array.from(genreMap.entries())
    .map(([genre, count]) => ({
      genre,
      count,
      percentage: totalMovies > 0 ? Math.round((count / totalMovies) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre));

  const viewingActivity = Array.from(activityMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  const ratingDistribution = Array.from(ratingCounts.entries()).map(([rating, count]) => ({
    rating,
    count,
  }));

  const statusDistribution = [
    { status: 'WATCHED', label: 'Watched', count: watchedCount },
    { status: 'WATCHING', label: 'Watching', count: watchingCount },
    { status: 'PLANNED', label: 'Planned', count: plannedCount },
  ];

  return {
    summary: {
      totalMovies,
      watchedCount,
      plannedCount,
      watchingCount,
      watchlistCount,
      favoritesCount,
      ratedCount,
      averageRating,
      totalWatchTimeMinutes,
      totalWatchTimeHours,
      totalWatchTimeFormatted: formatDuration(totalWatchTimeMinutes),
    },
    statusDistribution,
    genreDistribution,
    viewingActivity,
    ratingDistribution,
  };
}

async function getStatistics() {
  const movies = await storageService.readMovies();
  return calculateStatistics(movies);
}

module.exports = {
  calculateStatistics,
  getStatistics,
};
