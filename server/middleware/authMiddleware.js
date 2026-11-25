const jwt = require('jsonwebtoken')
const User = require('../models/User')
const asyncHandler = require('../utils/asyncHandler')

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401)
    throw new Error('Please log in to continue')
  }

  let decoded
  try {
    decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET)
  } catch {
    res.status(401)
    throw new Error('Your session has expired. Please log in again')
  }

  const user = await User.findById(decoded.id)
  if (!user) {
    res.status(401)
    throw new Error('This account no longer exists')
  }

  req.user = user
  next()
})

const optionalAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization
  if (header && header.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET)
      const user = await User.findById(decoded.id)
      if (user) req.user = user
    } catch {
      // an invalid token just means this visitor is treated as a guest
    }
  }
  next()
})

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    res.status(403)
    return next(new Error('You do not have permission to do that'))
  }
  next()
}

module.exports = { protect, authorize, optionalAuth }