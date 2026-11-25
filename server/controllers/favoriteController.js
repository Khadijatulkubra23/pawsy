const Favorite = require('../models/Favorite')
const Service = require('../models/Service')
const asyncHandler = require('../utils/asyncHandler')

const getFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .populate({ path: 'service', populate: { path: 'provider', select: 'name avatar verified location' } })
    .sort({ createdAt: -1 })

  const valid = favorites.filter((f) => f.service && f.service.isActive)
  res.json({ success: true, count: valid.length, favorites: valid })
})

const addFavorite = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.body.service)
  if (!service || !service.isActive) {
    res.status(404)
    throw new Error('Service not found')
  }

  const favorite = await Favorite.findOneAndUpdate(
    { user: req.user._id, service: service._id },
    {},
    { upsert: true, new: true, setDefaultsOnInsert: true }
  )
  res.status(201).json({ success: true, favorite })
})

const removeFavorite = asyncHandler(async (req, res) => {
  await Favorite.deleteOne({ user: req.user._id, service: req.params.serviceId })
  res.json({ success: true, message: 'Removed from favorites' })
})

module.exports = { getFavorites, addFavorite, removeFavorite }