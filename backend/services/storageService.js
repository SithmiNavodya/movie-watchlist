const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_DATA_FILE = path.join(__dirname, '..', 'data', 'movies.json');

// Serialized queue to prevent concurrent read-modify-write corruption.
let operationQueue = Promise.resolve();

function getDataFilePath(customPath) {
  return customPath || process.env.MOVIES_DATA_FILE || DEFAULT_DATA_FILE;
}

async function writeAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });

  const tmpSuffix = `${process.pid}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.tmp`;
  const tmpPath = `${filePath}.${tmpSuffix}`;
  const serialized = `${JSON.stringify(data, null, 2)}\n`;

  try {
    await fs.writeFile(tmpPath, serialized, 'utf8');
    await fs.rename(tmpPath, filePath);
  } catch (err) {
    try {
      await fs.unlink(tmpPath);
    } catch {
      // Ignore cleanup errors if temp file was not created or already renamed.
    }
    throw err;
  }
}

async function ensureDataFile(filePath) {
  const target = getDataFilePath(filePath);
  try {
    await fs.access(target);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeAtomic(target, []);
    } else {
      throw err;
    }
  }
  return target;
}

async function readMovies(filePath) {
  const target = await ensureDataFile(filePath);
  const raw = await fs.readFile(target, 'utf8');

  if (!raw.trim()) {
    return [];
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const parseError = new Error(`Corrupted JSON data file at ${target}: ${err.message}`);
    parseError.statusCode = 500;
    throw parseError;
  }

  if (!Array.isArray(parsed)) {
    const formatError = new Error(`Invalid movie data format in ${target}: expected an array.`);
    formatError.statusCode = 500;
    throw formatError;
  }

  return parsed;
}

function enqueue(task) {
  const next = operationQueue.then(task, task);
  operationQueue = next.catch(() => {});
  return next;
}

async function writeMovies(movies, filePath) {
  if (!Array.isArray(movies)) {
    throw new Error('Movies payload must be an array.');
  }
  const target = getDataFilePath(filePath);
  return enqueue(() => writeAtomic(target, movies));
}

/**
 * Runs a read-modify-write callback inside the serialized write queue.
 * If the mutator returns `{ movies, result }`, the updated `movies` array is
 * saved atomically before resolving to `result`.
 */
async function withMoviesLock(mutator, filePath) {
  const target = getDataFilePath(filePath);
  return enqueue(async () => {
    const movies = await readMovies(target);
    const outcome = await mutator(movies);
    if (outcome && Array.isArray(outcome.movies)) {
      await writeAtomic(target, outcome.movies);
      return outcome.result;
    }
    return outcome;
  });
}

module.exports = {
  DEFAULT_DATA_FILE,
  getDataFilePath,
  ensureDataFile,
  readMovies,
  writeMovies,
  withMoviesLock,
};
