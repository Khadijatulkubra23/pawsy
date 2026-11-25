const express = require('express')
const { body } = require('express-validator')
const { getProfile, updateProfile, updateAvatar, changePassword, deleteAccount } = require('../controllers/userController')
const { protect } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()
router.use(protect)

const profileRules = [
  body('name').trim().notEmpty().withMessage('Please enter your name').isLength({ max: 60 }).withMessage('Name can be up to 60 characters'),
  body('phone').optional({ values: 'falsy' }).trim().matches(/^\+?[0-9\s-]{7,15}$/).withMessage('Please enter a valid phone number'),
]

const avatarRules = [
  body('avatar')
    .optional({ values: 'falsy' })
    .custom((v) => typeof v === 'string' && v.length <= 90000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))
    .withMessage('Please upload a valid image (JPG, PNG or WebP)'),
]

const passwordRules = [
  body('currentPassword').notEmpty().withMessage('Please enter your current password'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[a-z]/).withMessage('Password needs a lowercase letter')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/\d/).withMessage('Password needs a number'),
]

router.get('/profile', getProfile)
router.put('/profile', profileRules, validate, updateProfile)
router.put('/avatar', avatarRules, validate, updateAvatar)
router.put('/password', passwordRules, validate, changePassword)
router.delete('/me', body('password').notEmpty().withMessage('Please enter your password'), validate, deleteAccount)

module.exports = router