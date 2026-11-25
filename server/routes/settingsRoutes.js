const express = require('express')
const { body } = require('express-validator')
const { getSettings, updateSettings } = require('../controllers/settingsController')
const { protect, authorize } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()

const url = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Please enter a full link starting with https://')

const rules = [
  body('contactEmail').trim().toLowerCase().isEmail().withMessage('Please enter a valid email address'),
  body('phone').trim().matches(/^\+?[0-9\s-]{7,15}$/).withMessage('Please enter a valid phone number'),
  body('location').trim().notEmpty().withMessage('Please enter a location').isLength({ max: 120 }).withMessage('Location can be up to 120 characters'),
  body('weekdayHours').trim().notEmpty().withMessage('Please enter the weekday hours').isLength({ max: 60 }).withMessage('Hours can be up to 60 characters'),
  body('sundayHours').trim().notEmpty().withMessage('Please enter the Sunday hours').isLength({ max: 60 }).withMessage('Hours can be up to 60 characters'),
  url('instagram'),
  url('facebook'),
  url('tiktok'),
  url('x'),
]

router.get('/', getSettings)
router.put('/', protect, authorize('admin'), rules, validate, updateSettings)

module.exports = router