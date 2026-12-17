const crypto = require('crypto');
const storageService = require('./storageService');
const { validateMovieInput } = require('../utils/validation');

class NotFoundError extends Error {
  constructor(message = 'Movie not found.') {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
  }
}

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

async function listMovies(filters = {}) {
  const movies = await storageService.readMovies();
  let result = [...movies];

  if (filters.search && typeof filters.search === 'string') {
    const query = filters.search.trim().toLowerCase();
    if (query) {
      result = result.filter((m) => m.title.toLowerCase().includes(query));
    }
  }

  if (filters.genre && typeof filters.genre === 'string') {
    const genre = filters.genre.trim().toLowerCase();
    if (genre) {
      result = result.filter((m) => (m.genre || '').toLowerCase() === genre);
    }
  }

  if (filters.year !== undefined && filters.year !== '') {
    const year = Number(filters.year);
    if (Number.isInteger(year)) {
      result = result.filter((m) => m.releaseYear === year);
    } else {
      result = [];
    }
  }

  if (filters.status && typeof filters.status === 'string') {
    const status = filters.status.trim().toUpperCase();
    if (status) {
      result = result.filter((m) => m.status === status);
    }
  }

  if (filters.minRating !== undefined && filters.minRating !== '') {
    const minRating = Number(filters.minRating);
    if (Number.isFinite(minRating)) {
      result = result.filter((m) => m.rating !== null && m.rating >= minRating);
    } else {
      result = [];
    }
  }

  if (filters.rating !== undefined && filters.rating !== '') {
    const rating = Number(filters.rating);
    if (Number.isFinite(rating)) {
      result = result.filter((m) => m.rating !== null && m.rating === rating);
    } else {
      result = [];
    }
  }

  if (filters.isFavorite !== undefined && filters.isFavorite !== '') {
    if (filters.isFavorite === true || filters.isFavorite === 'true') {
      result = result.filter((m) => m.isFavorite === true);
    } else if (filters.isFavorite === false || filters.isFavorite === 'false') {
      result = result.filter((m) => m.isFavorite === false);
    }
  }

  result.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
  return result;
}

async function getMovieById(id) {
  const movies = await storageService.readMovies();
  const movie = movies.find((m) => m.id === id);
  if (!movie) {
    throw new NotFoundError(`Movie with id "${id}" not found.`);
  }
  return movie;
}

async function createMovie(payload) {
  const validated = validateMovieInput(payload, { isUpdate: false });

  const watchedDate =
    validated.status === 'WATCHED' && !validated.watchedDate
      ? getTodayDateString()
      : validated.watchedDate;

  const newMovie = {
    id: crypto.randomUUID(),
    title: validated.title,
    releaseYear: validated.releaseYear,
    genre: validated.genre,
    duration: validated.duration,
    director: validated.director,
    posterUrl: validated.posterUrl,
    description: validated.description,
    status: validated.status,
    rating: validated.rating,
    review: validated.review,
    isFavorite: validated.isFavorite,
    addedDate: new Date().toISOString(),
    watchedDate,
  };

  return storageService.withMoviesLock((movies) => ({
    movies: [...movies, newMovie],
    result: newMovie,
  }));
}

async function updateMovie(id, payload) {
  const updates = validateMovieInput(payload, { isUpdate: true });

  return storageService.withMoviesLock((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new NotFoundError(`Movie with id "${id}" not found.`);
    }

    const existing = movies[index];
    const nextStatus = updates.status !== undefined ? updates.status : existing.status;

    let nextWatchedDate =
      updates.watchedDate !== undefined ? updates.watchedDate : existing.watchedDate;

    if (nextStatus === 'WATCHED' && !nextWatchedDate && updates.watchedDate === undefined) {
      nextWatchedDate = getTodayDateString();
    }

    const updatedMovie = {
      ...existing,
      ...updates,
      id: existing.id,
      addedDate: existing.addedDate,
      watchedDate: nextWatchedDate,
    };

    const nextMovies = [...movies];
    nextMovies[index] = updatedMovie;

    return {
      movies: nextMovies,
      result: updatedMovie,
    };
  });
}

async function deleteMovie(id) {
  return storageService.withMoviesLock((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new NotFoundError(`Movie with id "${id}" not found.`);
    }

    const [removed] = movies.slice(index, index + 1);
    const nextMovies = movies.filter((m) => m.id !== id);

    return {
      movies: nextMovies,
      result: removed,
    };
  });
}

module.exports = {
  NotFoundError,
  listMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};
