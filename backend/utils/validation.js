const VALID_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

class ValidationError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.details = details;
  }
}

function isEmpty(value) {
  return value === undefined || value === null || value === '';
}

function normalizeOptionalString(value, fieldName, errors) {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    errors.push(`${fieldName} must be a string.`);
    return '';
  }
  return value.trim();
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeWatchedDate(value, errors) {
  if (isEmpty(value)) {
    return null;
  }
  if (typeof value !== 'string') {
    errors.push('watchedDate must be a valid date string.');
    return null;
  }
  const trimmed = value.trim();
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    errors.push('watchedDate must be a valid date.');
    return null;
  }
  // Keep YYYY-MM-DD format if provided as date-only, otherwise full ISO string
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  return parsed.toISOString();
}

/**
 * Validates and normalizes incoming movie payload for create or update operations.
 * Throws ValidationError (400) if any field violates schema constraints.
 */
function validateMovieInput(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Request body must be a JSON object.', [
      'Request body must be a JSON object.',
    ]);
  }

  const errors = [];
  const data = {};

  // title (required on create; if provided on update, must be non-empty)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'title')) {
    if (typeof payload.title !== 'string' || payload.title.trim().length === 0) {
      errors.push('Title is required and cannot be empty.');
    } else {
      data.title = payload.title.trim();
    }
  }

  // releaseYear (optional integer between 1888 and current year + 5)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'releaseYear')) {
    if (isEmpty(payload.releaseYear)) {
      data.releaseYear = null;
    } else {
      const year = Number(payload.releaseYear);
      const maxYear = new Date().getFullYear() + 5;
      if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
        errors.push(`Release year must be a valid year between 1888 and ${maxYear}.`);
      } else {
        data.releaseYear = year;
      }
    }
  }

  // genre (optional string)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'genre')) {
    data.genre = normalizeOptionalString(payload.genre, 'Genre', errors);
  }

  // duration (optional positive integer in minutes)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'duration')) {
    if (isEmpty(payload.duration)) {
      data.duration = null;
    } else {
      const duration = Number(payload.duration);
      if (!Number.isInteger(duration) || duration <= 0 || duration > 1500) {
        errors.push('Duration must be a positive whole number of minutes (1–1500).');
      } else {
        data.duration = duration;
      }
    }
  }

  // director (optional string)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'director')) {
    data.director = normalizeOptionalString(payload.director, 'Director', errors);
  }

  // posterUrl (optional valid http/https URL)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'posterUrl')) {
    const posterUrl = normalizeOptionalString(payload.posterUrl, 'Poster URL', errors);
    if (posterUrl && !isValidHttpUrl(posterUrl)) {
      errors.push('Poster URL must be a valid http:// or https:// URL.');
    } else {
      data.posterUrl = posterUrl;
    }
  }

  // description (optional string)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'description')) {
    data.description = normalizeOptionalString(payload.description, 'Description', errors);
  }

  // status (PLANNED | WATCHING | WATCHED; defaults to PLANNED on create)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'status')) {
    if (!isUpdate && isEmpty(payload.status)) {
      data.status = 'PLANNED';
    } else if (typeof payload.status !== 'string' || !VALID_STATUSES.includes(payload.status)) {
      errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
    } else {
      data.status = payload.status;
    }
  }

  // rating (optional number 1–10)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'rating')) {
    if (isEmpty(payload.rating)) {
      data.rating = null;
    } else {
      const rating = Number(payload.rating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 10) {
        errors.push('Rating must be a number between 1 and 10.');
      } else {
        data.rating = Math.round(rating * 10) / 10;
      }
    }
  }

  // review (optional string)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'review')) {
    data.review = normalizeOptionalString(payload.review, 'Review', errors);
  }

  // isFavorite (optional boolean, default false on create)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'isFavorite')) {
    if (!isUpdate && payload.isFavorite === undefined) {
      data.isFavorite = false;
    } else if (typeof payload.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean.');
    } else {
      data.isFavorite = payload.isFavorite;
    }
  }

  // watchedDate (optional date string or null)
  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'watchedDate')) {
    data.watchedDate = normalizeWatchedDate(payload.watchedDate, errors);
  }

  if (errors.length > 0) {
    throw new ValidationError(errors[0], errors);
  }

  return data;
}

module.exports = {
  VALID_STATUSES,
  ValidationError,
  validateMovieInput,
};
