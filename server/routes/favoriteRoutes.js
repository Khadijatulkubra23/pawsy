const express = require('express')
const { body } = require('express-validator')
const { getFavorites, addFavorite, removeFavorite } = require('../controllers/favoriteController')
const { protect } = require('../middleware/authMiddleware')
const validate = require('../middleware/validate')

const router = express.Router()
router.use(protect)

router.get('/', getFavorites)
router.post('/', body('service').isMongoId().withMessage('Please choose a service'), validate, addFavorite)
router.delete('/:serviceId', removeFavorite)

module.exports = router