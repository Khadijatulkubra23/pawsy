const Provider = require('../models/Provider')
const asyncHandler = require('../utils/asyncHandler')

const getProviders = asyncHandler(async (req, res) => {
  const { category, limit = 8 } = req.query
  const filter = category && category !== 'all' ? { categories: category } : {}
  const providers = await Provider.find(filter).sort({ rating: -1 }).limit(Number(limit))
  res.json({ success: true, count: providers.length, providers })
})

const getProvider = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id)
  if (!provider) {
    res.status(404)
    throw new Error('Provider not found')
  }
  res.json({ success: true, provider })
})

module.exports = { getProviders, getProvider }