const express = require('express')
const { body } = require('express-validator')
const { getStats } = require('../controllers/adminController')
const c = require('../controllers/adminCrudController')
const { protect, authorize } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()
router.use(protect, authorize('admin'))

const CATS = ['grooming', 'walking', 'boarding', 'sitting', 'veterinary', 'daycare']

const serviceRules = [
  body('name').trim().notEmpty().withMessage('Service name is required'),
  body('category').isIn(CATS).withMessage('Please choose a valid category'),
  body('provider').isMongoId().withMessage('Please choose a provider'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('shortDescription').optional().isLength({ max: 120 }).withMessage('Short description can be up to 120 characters'),
  body('images').optional().isArray().withMessage('Images must be a list'),
  body('packages').optional().isArray().withMessage('Packages must be a list'),
  body('packages.*.name').trim().notEmpty().withMessage('Each package needs a name'),
  body('packages.*.price').isFloat({ min: 0 }).withMessage('Each package needs a valid price'),
  body('timeSlots').optional().isArray({ min: 1 }).withMessage('Add at least one time slot'),
  body('timeSlots.*').matches(/^(0[1-9]|1[0-2]):[0-5]\d (AM|PM)$/).withMessage('Time slots must look like 09:00 AM'),
  body('isActive').optional().isBoolean().withMessage('Invalid status'),
]

const providerRules = [
  body('name').trim().notEmpty().withMessage('Provider name is required'),
  body('categories').isArray({ min: 1 }).withMessage('Choose at least one category'),
  body('categories.*').isIn(CATS).withMessage('Please choose valid categories'),
  body('startingPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Starting price must be a positive number'),
]

const roleRules = [body('role').isIn(['user', 'provider', 'admin']).withMessage('Please choose a valid role')]

router.get('/stats', getStats)

router.get('/services', c.getServices)
router.post('/services', serviceRules, validate, c.createService)
router.put('/services/:id', serviceRules, validate, c.updateService)
router.delete('/services/:id', c.deleteService)

router.get('/providers', c.getProviders)
router.post('/providers', providerRules, validate, c.createProvider)
router.put('/providers/:id', providerRules, validate, c.updateProvider)
router.delete('/providers/:id', c.deleteProvider)

router.get('/users', c.getUsers)
router.put('/users/:id', roleRules, validate, c.updateUserRole)
router.delete('/users/:id', c.deleteUser)

router.get('/reviews', c.getReviews)
router.delete('/reviews/:id', c.deleteReview)

router.get('/pets', c.getPets)
router.delete('/pets/:id', c.deletePet)

module.exports = router