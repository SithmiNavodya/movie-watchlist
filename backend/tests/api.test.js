const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

process.env.NODE_ENV = 'test';

let dataFile;
let server;
let baseUrl;

async function startServer(targetDataFile) {
  process.env.MOVIES_DATA_FILE = targetDataFile;
  const app = require('../app');
  return new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => {
      const { port } = instance.address();
      resolve({ instance, url: `http://127.0.0.1:${port}` });
    });
  });
}

async function stopServer(instance) {
  if (!instance) return;
  await new Promise((resolve, reject) => {
    instance.close((err) => (err ? reject(err) : resolve()));
  });
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: response.status, body };
}

describe('Movie Watchlist REST API & JSON Persistence', () => {
  before(async () => {
    dataFile = path.join(os.tmpdir(), `movie-watchlist-test-${Date.now()}.json`);
    const started = await startServer(dataFile);
    server = started.instance;
    baseUrl = started.url;
  });

  beforeEach(async () => {
    await fs.writeFile(dataFile, '[]\n', 'utf8');
  });

  after(async () => {
    await stopServer(server);
    try {
      await fs.unlink(dataFile);
    } catch {
      // Ignore cleanup if already removed
    }
  });

  it('responds with ok on GET /api/health', async () => {
    const res = await request(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('rejects missing title, invalid status, invalid rating, invalid URL, and malformed JSON', async () => {
    const missingTitle = await request(`${baseUrl}/api/movies`, {
      method: 'POST',
      body: JSON.stringify({ genre: 'Sci-Fi' }),
    });
    assert.equal(missingTitle.status, 400);
    assert.match(missingTitle.body.error, /title/i);

    const blankTitle = await request(`${baseUrl}/api/movies`, {
      method: 'POST',
      body: JSON.stringify({ title: '   ' }),
    });
    assert.equal(blankTitle.status, 400);

    const invalidStatus = await request(`${baseUrl}/api/movies`, {
      method: 'POST',
      body: JSON.stringify({ title: 'Test Movie', status: 'DROPPED' }),
    });
    assert.equal(invalidStatus.status, 400);
    assert.match(invalidStatus.body.error, /status/i);

    const ratingTooHigh = await request(`${baseUrl}/api/movies`, {
      method: 'POST',
      body: JSON.stringify({ title: 'Test Movie', rating: 11 }),
    });
    assert.equal(ratingTooHigh.status, 400);
    assert.match(ratingTooHigh.body.error, /rating/i);

    const ratingTooLow = await request(`${baseUrl}/api/movies`, {
      method: 'POST',
      body: JSON.stringify({ title: 'Test Movie', rating: 0 }),
    });
    assert.equal(ratingTooLow.status, 400);

    const invalidPoster = await request(`${baseUrl}/api/movies`, {
      method: 'POST',
      body: JSON.stringify({ title: 'Test Movie', posterUrl: 'not-a-url' }),
    });
    assert.equal(invalidPoster.status, 400);

    const badJson = await fetch(`${baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ invalid json',
    });
    assert.equal(badJson.status, 400);
  });

  it('supports full CRUD lifecycle and auto-sets watchedDate when marked WATCHED', async () => {
    const created = await request(`${baseUrl}/api/movies`, {
      method: 'POST',
      body: JSON.stringify({
        title: 'Space Journey',
        releaseYear: 2024,
        genre: 'Sci-Fi',
        duration: 138,
        director: 'Elena Vance',
        description: 'A deep-space odyssey.',
        status: 'PLANNED',
      }),
    });
    assert.equal(created.status, 201);
    assert.ok(created.body.id);
    assert.ok(created.body.addedDate);
    assert.equal(created.body.status, 'PLANNED');
    assert.equal(created.body.watchedDate, null);

    const movieId = created.body.id;

    // Read single
    const fetched = await request(`${baseUrl}/api/movies/${movieId}`);
    assert.equal(fetched.status, 200);
    assert.equal(fetched.body.title, 'Space Journey');

    // Update to WATCHED with rating, review, favorite
    const updated = await request(`${baseUrl}/api/movies/${movieId}`, {
      method: 'PUT',
      body: JSON.stringify({
        status: 'WATCHED',
        rating: 9,
        review: 'Visually stunning and memorable.',
        isFavorite: true,
      }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.status, 'WATCHED');
    assert.ok(updated.body.watchedDate);
    assert.equal(updated.body.rating, 9);
    assert.equal(updated.body.isFavorite, true);

    // Delete
    const deleted = await request(`${baseUrl}/api/movies/${movieId}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.status, 200);

    // Verify 404 after delete
    const afterDelete = await request(`${baseUrl}/api/movies/${movieId}`);
    assert.equal(afterDelete.status, 404);
  });

  it('returns 404 for nonexistent movie IDs on GET, PUT, and DELETE', async () => {
    const g = await request(`${baseUrl}/api/movies/missing-id`);
    assert.equal(g.status, 404);

    const p = await request(`${baseUrl}/api/movies/missing-id`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'WATCHED' }),
    });
    assert.equal(p.status, 404);

    const d = await request(`${baseUrl}/api/movies/missing-id`, {
      method: 'DELETE',
    });
    assert.equal(d.status, 404);
  });

  it('filters movies accurately by search, genre, year, status, rating, minRating, and isFavorite', async () => {
    const seed = [
      {
        title: 'Space Journey',
        releaseYear: 2024,
        genre: 'Sci-Fi',
        duration: 140,
        status: 'WATCHED',
        rating: 9,
        isFavorite: true,
        watchedDate: '2026-01-10',
      },
      {
        title: 'Night City',
        releaseYear: 2022,
        genre: 'Thriller',
        duration: 112,
        status: 'WATCHED',
        rating: 7,
        isFavorite: false,
        watchedDate: '2026-02-14',
      },
      {
        title: 'Wild Horizon',
        releaseYear: 2024,
        genre: 'Adventure',
        duration: 125,
        status: 'PLANNED',
        rating: null,
        isFavorite: false,
      },
    ];

    for (const item of seed) {
      const res = await request(`${baseUrl}/api/movies`, {
        method: 'POST',
        body: JSON.stringify(item),
      });
      assert.equal(res.status, 201);
    }

    const bySearch = await request(`${baseUrl}/api/movies?search=night`);
    assert.equal(bySearch.body.length, 1);
    assert.equal(bySearch.body[0].title, 'Night City');

    const byGenre = await request(`${baseUrl}/api/movies?genre=sci-fi`);
    assert.equal(byGenre.body.length, 1);
    assert.equal(byGenre.body[0].title, 'Space Journey');

    const byYear = await request(`${baseUrl}/api/movies?year=2024`);
    assert.equal(byYear.body.length, 2);

    const byStatus = await request(`${baseUrl}/api/movies?status=PLANNED`);
    assert.equal(byStatus.body.length, 1);
    assert.equal(byStatus.body[0].title, 'Wild Horizon');

    const byMinRating = await request(`${baseUrl}/api/movies?minRating=8`);
    assert.equal(byMinRating.body.length, 1);
    assert.equal(byMinRating.body[0].title, 'Space Journey');

    const byExactRating = await request(`${baseUrl}/api/movies?rating=7`);
    assert.equal(byExactRating.body.length, 1);
    assert.equal(byExactRating.body[0].title, 'Night City');

    const byFavorite = await request(`${baseUrl}/api/movies?isFavorite=true`);
    assert.equal(byFavorite.body.length, 1);
    assert.equal(byFavorite.body[0].title, 'Space Journey');
  });

  it('calculates viewing statistics accurately on GET /api/statistics', async () => {
    const seed = [
      {
        title: 'Space Journey',
        genre: 'Sci-Fi',
        duration: 150,
        status: 'WATCHED',
        rating: 9,
        isFavorite: true,
        watchedDate: '2026-01-12',
      },
      {
        title: 'Night City',
        genre: 'Thriller',
        duration: 90,
        status: 'WATCHED',
        rating: 7,
        isFavorite: false,
        watchedDate: '2026-01-20',
      },
      {
        title: 'Starlight',
        genre: 'Sci-Fi',
        duration: 120,
        status: 'WATCHING',
        rating: null,
        isFavorite: true,
      },
      {
        title: 'Wild Horizon',
        genre: 'Adventure',
        duration: 110,
        status: 'PLANNED',
        rating: null,
        isFavorite: false,
      },
    ];

    for (const item of seed) {
      await request(`${baseUrl}/api/movies`, {
        method: 'POST',
        body: JSON.stringify(item),
      });
    }

    const res = await request(`${baseUrl}/api/statistics`);
    assert.equal(res.status, 200);
    assert.equal(res.body.summary.totalMovies, 4);
    assert.equal(res.body.summary.watchedCount, 2);
    assert.equal(res.body.summary.watchingCount, 1);
    assert.equal(res.body.summary.plannedCount, 1);
    assert.equal(res.body.summary.watchlistCount, 2);
    assert.equal(res.body.summary.favoritesCount, 2);
    assert.equal(res.body.summary.averageRating, 8);
    assert.equal(res.body.summary.totalWatchTimeMinutes, 240);
    assert.equal(res.body.summary.totalWatchTimeFormatted, '4h 0m');
    assert.equal(res.body.genreDistribution[0].genre, 'Sci-Fi');
    assert.equal(res.body.genreDistribution[0].count, 2);
    assert.equal(res.body.genreDistribution[0].percentage, 50);
    assert.equal(res.body.viewingActivity.length, 1);
    assert.equal(res.body.viewingActivity[0].month, '2026-01');
    assert.equal(res.body.viewingActivity[0].count, 2);
  });

  it('persists movie records safely across backend restart and concurrent writes', async () => {
    // Send 5 parallel POST requests to verify serialized atomic writes
    const results = await Promise.all(
      [1, 2, 3, 4, 5].map((n) =>
        request(`${baseUrl}/api/movies`, {
          method: 'POST',
          body: JSON.stringify({
            title: `Concurrent Film ${n}`,
            genre: 'Drama',
            releaseYear: 2020 + n,
            status: 'PLANNED',
          }),
        })
      )
    );
    for (const r of results) {
      assert.equal(r.status, 201);
    }

    // Simulate full backend restart by stopping and restarting server on the same JSON file
    await stopServer(server);
    const restarted = await startServer(dataFile);
    server = restarted.instance;
    baseUrl = restarted.url;

    const afterRestart = await request(`${baseUrl}/api/movies`);
    assert.equal(afterRestart.status, 200);
    assert.equal(afterRestart.body.length, 5);
  });
});
