export const notFound = (req, res, next) => {
  const error = new Error(`Not found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  const isProduction = process.env.NODE_ENV === 'production';

  if (err.name === 'CastError') {
    res.status(404);
    return res.json({ success: false, message: 'Resource not found' });
  }

  if (err.code === 11000) {
    res.status(409);
    return res.json({ success: false, message: 'Duplicate field value entered' });
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Server error',
    stack: isProduction ? undefined : err.stack
  });
};
