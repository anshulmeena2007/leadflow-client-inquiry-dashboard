function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON',
      message: 'Request body contains malformed JSON.',
    });
  }

  return res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal Server Error' : err.name || 'Request Error',
    message:
      statusCode >= 500 && isProd
        ? 'An unexpected server error occurred.'
        : err.message || 'An unexpected error occurred.',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
