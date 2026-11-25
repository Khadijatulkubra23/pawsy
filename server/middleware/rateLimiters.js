const rateLimit = require('express-rate-limit')

const make = (minutes, limit, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message },
    ...extra,
  })

module.exports = {
  apiLimiter: make(15, 600, 'Too many requests. Please slow down for a moment.'),
  authLimiter: make(15, 20, 'Too many attempts. Please wait a few minutes and try again.', { skipSuccessfulRequests: true }),
  resetLimiter: make(60, 5, 'Too many reset requests. Please try again in an hour.'),
  contactLimiter: make(60, 10, "You've sent a lot of messages. Please try again later."),
  newsletterLimiter: make(60, 10, 'Too many sign-up attempts. Please try again later.'),
}