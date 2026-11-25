const Service = require('../models/Service')
const asyncHandler = require('../utils/asyncHandler')

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const sortOptions = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
}

const getServices = asyncHandler(async (req, res) => {
  const { search, category, provider, location, minPrice, maxPrice, rating, sort = 'newest' } = req.query
  const page = Math.max(parseInt(req.query.page) || 1, 1)
  const limit = Math.min(parseInt(req.query.limit) || 9, 50)

  const filter = { isActive: true }
  if (category && category !== 'all') filter.category = category
  if (provider && provider !== 'all') filter.provider = provider
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ name: rx }, { shortDescription: rx }, { description: rx }]
  }
  if (location) filter.location = new RegExp(escapeRegex(location), 'i')
  if (minPrice || maxPrice) {
    filter.price = {}
    if (minPrice) filter.price.$gte = Number(minPrice)
    if (maxPrice) filter.price.$lte = Number(maxPrice)
  }
  if (rating) filter.rating = { $gte: Number(rating) }

  const total = await Service.countDocuments(filter)
  const services = await Service.find(filter)
    .populate('provider', 'name avatar verified location')
    .sort(sortOptions[sort] || sortOptions.newest)
    .skip((page - 1) * limit)
    .limit(limit)

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), services })
})

const getService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id).populate('provider')
  if (!service) {
    res.status(404)
    throw new Error('Service not found')
  }
  res.json({ success: true, service })
})

const createService = asyncHandler(async (req, res) => {
  const service = await Service.create(req.body)
  res.status(201).json({ success: true, service })
})

const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
  if (!service) {
    res.status(404)
    throw new Error('Service not found')
  }
  res.json({ success: true, service })
})

const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id)
  if (!service) {
    res.status(404)
    throw new Error('Service not found')
  }
  res.json({ success: true, message: 'Service deleted' })
})

module.exports = { getServices, getService, createService, updateService, deleteService }