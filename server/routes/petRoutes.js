const express = require('express')
const { body } = require('express-validator')
const { getPets, getPet, createPet, updatePet, deletePet } = require('../controllers/petController')
const { protect } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()
router.use(protect)

const petRules = [
  body('name').trim().notEmpty().withMessage("Please enter your pet's name"),
  body('type').isIn(['dog', 'cat', 'bird', 'rabbit', 'other']).withMessage('Please choose a valid pet type'),
  body('age').optional({ values: 'falsy' }).isFloat({ min: 0, max: 40 }).withMessage('Please enter a realistic age'),
  body('weight').optional({ values: 'falsy' }).isFloat({ min: 0, max: 150 }).withMessage('Please enter a realistic weight'),
  body('gender').optional().isIn(['male', 'female', 'unknown']).withMessage('Please choose a valid gender'),
  body('photo')
    .optional({ values: 'falsy' })
    .custom((v) => typeof v === 'string' && v.length <= 90000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))
    .withMessage('Please upload a valid image (JPG, PNG or WebP)'),
]

router.get('/', getPets)
router.post('/', petRules, validate, createPet)
router.get('/:id', getPet)
router.put('/:id', petRules, validate, updatePet)
router.delete('/:id', deletePet)

module.exports = router