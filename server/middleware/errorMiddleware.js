const notFound = (req, res, next) => {
  res.status(404)
  next(new Error(`Route not found: ${req.originalUrl}`))
}

const errorHandler = (err, req, res, next) => {
  let status = res.statusCode === 200 ? 500 : res.statusCode
  let message = err.message

  if (err.code === 11000) {
    status = 400
    message = `${Object.keys(err.keyValue)[0]} is already registered`
  }
  if (err.name === 'ValidationError') {
    status = 400
    message = Object.values(err.errors).map((e) => e.message).join(', ')
  }
  if (err.name === 'CastError') {
    status = 400
    message = 'Invalid ID format'
  }
  if (err.type === 'entity.too.large') {
    status = 413
    message = 'That upload is too large'
  }
  if (err.type === 'entity.parse.failed') {
    status = 400
    message = 'Invalid request format'
  }

  if (status >= 500) {
    console.error(err)
    if (process.env.NODE_ENV === 'production') {
      message = 'Something went wrong on our side. Please try again in a moment.'
    }
  }

  res.status(status).json({ success: false, message })
}

module.exports = { notFound, errorHandler }