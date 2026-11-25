const express = require('express')
const { body } = require('express-validator')
const { getSlots, getBookings, createBooking, updateBooking, cancelBooking } = require('../controllers/bookingController')
const { protect } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()

const dateRule = (optional) => {
  const rule = body('date')
  return (optional ? rule.optional() : rule).matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Please choose a valid date')
}

const createRules = [
  body('pet').isMongoId().withMessage('Please choose a pet'),
  body('service').isMongoId().withMessage('Please choose a service'),
  dateRule(false),
  body('time').trim().notEmpty().withMessage('Please choose a time'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes can be up to 500 characters'),
]

const updateRules = [
  dateRule(true),
  body('time').optional().trim().notEmpty().withMessage('Please choose a time'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes can be up to 500 characters'),
  body('status').optional().isIn(['pending', 'confirmed', 'completed', 'cancelled']).withMessage('Invalid status'),
  body('paymentStatus').optional().isIn(['unpaid', 'paid', 'refunded']).withMessage('Invalid payment status'),
]

router.get('/slots', getSlots)

router.use(protect)
router.get('/', getBookings)
router.post('/', createRules, validate, createBooking)
router.put('/:id', updateRules, validate, updateBooking)
router.delete('/:id', cancelBooking)

module.exports = router