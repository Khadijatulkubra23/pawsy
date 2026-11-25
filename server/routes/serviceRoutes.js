const express = require('express')
const { body } = require('express-validator')
const {
  getServices, getService, createService, updateService, deleteService,
} = require('../controllers/serviceController')
const { protect, authorize } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()

const serviceRules = [
  body('name').trim().notEmpty().withMessage('Service name is required'),
  body('category')
    .isIn(['grooming', 'walking', 'boarding', 'sitting', 'veterinary', 'daycare'])
    .withMessage('Please choose a valid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('provider').isMongoId().withMessage('A valid provider is required'),
]

router.get('/', getServices)
router.get('/:id', getService)
router.post('/', protect, authorize('admin'), serviceRules, validate, createService)
router.put('/:id', protect, authorize('admin'), updateService)
router.delete('/:id', protect, authorize('admin'), deleteService)

module.exports = router