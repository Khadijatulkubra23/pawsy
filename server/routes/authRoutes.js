const express = require('express')
const { body } = require('express-validator')
const { register, login, getMe, forgotPassword, resetPassword } = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')
const { authLimiter, resetLimiter } = require('../middleware/rateLimiters')
const validate = require('../middleware/validate')

const router = express.Router()

const emailRule = body('email').trim().toLowerCase().isEmail().withMessage('Please enter a valid email address')

const passwordRule = body('password')
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  .matches(/[a-z]/).withMessage('Password needs a lowercase letter')
  .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
  .matches(/\d/).withMessage('Password needs a number')

const registerRules = [
  body('name').trim().notEmpty().withMessage('Please enter your name'),
  emailRule,
  passwordRule,
  body('phone')
    .optional({ values: 'falsy' })
    .matches(/^\+?[0-9\s-]{7,15}$/).withMessage('Please enter a valid phone number'),
]

const loginRules = [
  emailRule,
  body('password').notEmpty().withMessage('Please enter your password'),
]

const resetRules = [
  body('token').trim().notEmpty().withMessage('This reset link is invalid. Please request a new one'),
  passwordRule,
]

router.post('/register', authLimiter, registerRules, validate, register)
router.post('/login', authLimiter, loginRules, validate, login)
router.post('/forgot-password', resetLimiter, emailRule, validate, forgotPassword)
router.post('/reset-password', resetLimiter, resetRules, validate, resetPassword)
router.get('/me', protect, getMe)

module.exports = router