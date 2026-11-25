const express = require('express')
const { getProviders, getProvider } = require('../controllers/providerController')

const router = express.Router()

router.get('/', getProviders)
router.get('/:id', getProvider)

module.exports = router