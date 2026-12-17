function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON payload in request body.',
    });
  }

  const statusCode = err && err.statusCode ? err.statusCode : 500;

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  const response = {
    error: statusCode >= 500 ? 'Internal server error.' : err.message,
  };

  if (err && Array.isArray(err.details) && err.details.length > 0 && statusCode < 500) {
    response.details = err.details;
  }

  return res.status(statusCode).json(response);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
