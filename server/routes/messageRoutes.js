const express = require('express')
const { body } = require('express-validator')
const c = require('../controllers/messageController')
const { protect, authorize, optionalAuth } = require('../middleware/authMiddleware')
const { contactLimiter } = require('../middleware/rateLimiters')
const validate = require('../middleware/validate')

const router = express.Router()

const contactRules = [
  body('name').trim().notEmpty().withMessage('Please enter your name'),
  body('email').trim().toLowerCase().isEmail().withMessage('Please enter a valid email address'),
  body('phone').optional({ values: 'falsy' }).matches(/^\+?[0-9\s-]{7,15}$/).withMessage('Please enter a valid phone number'),
  body('subject').trim().notEmpty().withMessage('Please enter a subject'),
  body('message').trim().isLength({ min: 10, max: 1000 }).withMessage('Please write between 10 and 1000 characters'),
]

const threadRules = [
  body('subject').trim().notEmpty().withMessage('Please enter a subject').isLength({ max: 120 }).withMessage('Subject can be up to 120 characters'),
  body('message').trim().isLength({ min: 10, max: 1000 }).withMessage('Please write between 10 and 1000 characters'),
]

const replyRules = [body('text').trim().isLength({ min: 1, max: 1000 }).withMessage('Please write a reply (up to 1000 characters)')]

router.post('/', contactLimiter, optionalAuth, contactRules, validate, c.createMessage)

router.get('/mine', protect, c.getMine)
router.post('/mine', protect, threadRules, validate, c.createMine)
router.post('/mine/:id/replies', protect, replyRules, validate, c.replyMine)
router.put('/mine/:id/seen', protect, c.markSeen)

router.get('/', protect, authorize('admin'), c.getMessages)
router.post('/:id/replies', protect, authorize('admin'), replyRules, validate, c.replyAdmin)
router.put('/:id/read', protect, authorize('admin'), c.markRead)
router.delete('/:id', protect, authorize('admin'), c.deleteMessage)

module.exports = router