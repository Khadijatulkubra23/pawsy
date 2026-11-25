const express = require('express')
const { body } = require('express-validator')
const { getReviews, createReview } = require('../controllers/reviewController')
const { protect } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()

const rules = [
  body('booking').isMongoId().withMessage('Please choose a booking to review'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Please choose a star rating'),
  body('comment').trim().isLength({ min: 10, max: 500 }).withMessage('Please write between 10 and 500 characters'),
]

router.get('/', getReviews)
router.post('/', protect, rules, validate, createReview)

module.exports = router