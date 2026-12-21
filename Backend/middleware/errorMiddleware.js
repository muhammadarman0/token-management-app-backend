const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError" || err.name === "CastError") statusCode = 400;
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") statusCode = 401;
  if (err.code === 11000) {
    statusCode = 409;
    message = "Record already exists";
  }
  if (statusCode >= 500) {
    console.error(err);
    message = "Internal server error";
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
