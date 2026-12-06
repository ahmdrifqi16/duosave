const errorHandler = (err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      errors[field] = detail.message;
    }

    return res.status(400).json({
      message: 'Validasi data gagal',
      errors,
    });
  }

  if (err.name === 'CastError') {
    const field = err.path || 'id';
    return res.status(400).json({
      message: 'Format data tidak valid',
      errors: { [field]: 'Format nilai tidak valid' },
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan pada server'
      : err.message || 'Terjadi kesalahan pada server';

  return res.status(statusCode).json({
    message,
    ...(err.errors ? { errors: err.errors } : {}),
  });
};

export default errorHandler;
