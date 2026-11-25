const User = require('../models/User')
const Pet = require('../models/Pet')
const Provider = require('../models/Provider')
const Service = require('../models/Service')
const Booking = require('../models/Booking')
const Favorite = require('../models/Favorite')
const Review = require('../models/Review')
const asyncHandler = require('../utils/asyncHandler')
const pick = require('../utils/pick')

const ACTIVE = ['pending', 'confirmed']
const serviceFields = ['name', 'category', 'shortDescription', 'description', 'images', 'provider', 'packages', 'price', 'location', 'timeSlots', 'isActive']
const providerFields = ['name', 'categories', 'tagline', 'description', 'avatar', 'location', 'startingPrice', 'verified', 'availableToday']
const userFields = 'name email phone role createdAt'

const fail = (res, code, message) => {
  res.status(code)
  throw new Error(message)
}

const unbump = async (Model, id, rating) => {
  const doc = await Model.findById(id)
  if (!doc) return
  const count = doc.numReviews - 1
  if (count <= 0) {
    doc.numReviews = 0
    doc.rating = 0
  } else {
    const value = (doc.rating * doc.numReviews - rating) / count
    doc.rating = Math.round(Math.min(5, Math.max(0, value)) * 100) / 100
    doc.numReviews = count
  }
  await doc.save()
}

const getServices = asyncHandler(async (req, res) => {
  const services = await Service.find().populate('provider', 'name').sort({ createdAt: -1 })
  res.json({ success: true, count: services.length, services })
})

const createService = asyncHandler(async (req, res) => {
  if (!(await Provider.exists({ _id: req.body.provider }))) fail(res, 404, 'Provider not found')
  const service = await Service.create(pick(req.body, serviceFields))
  await service.populate('provider', 'name')
  res.status(201).json({ success: true, service })
})

const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id)
  if (!service) fail(res, 404, 'Service not found')
  if (req.body.provider && !(await Provider.exists({ _id: req.body.provider }))) fail(res, 404, 'Provider not found')
  Object.assign(service, pick(req.body, serviceFields))
  await service.save()
  await service.populate('provider', 'name')
  res.json({ success: true, service })
})

const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id)
  if (!service) fail(res, 404, 'Service not found')
  if (await Booking.exists({ service: service._id, status: { $in: ACTIVE } })) {
    fail(res, 400, 'This service has upcoming bookings. Cancel them first, or hide the service instead')
  }
  await Favorite.deleteMany({ service: service._id })
  await service.deleteOne()
  res.json({ success: true, message: 'Service deleted' })
})

const getProviders = asyncHandler(async (req, res) => {
  const providers = await Provider.find().sort({ createdAt: -1 })
  res.json({ success: true, count: providers.length, providers })
})

const createProvider = asyncHandler(async (req, res) => {
  const provider = await Provider.create(pick(req.body, providerFields))
  res.status(201).json({ success: true, provider })
})

const updateProvider = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id)
  if (!provider) fail(res, 404, 'Provider not found')
  Object.assign(provider, pick(req.body, providerFields))
  await provider.save()
  res.json({ success: true, provider })
})

const deleteProvider = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id)
  if (!provider) fail(res, 404, 'Provider not found')
  if (await Service.exists({ provider: provider._id })) {
    fail(res, 400, 'This provider still has services. Delete or reassign them first')
  }
  await provider.deleteOne()
  res.json({ success: true, message: 'Provider deleted' })
})

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select(userFields).sort({ createdAt: -1 })
  res.json({ success: true, count: users.length, users })
})

const updateUserRole = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) fail(res, 400, "You can't change your own role")
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true }).select(userFields)
  if (!user) fail(res, 404, 'User not found')
  res.json({ success: true, user })
})

const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) fail(res, 400, "You can't delete your own account")
  const user = await User.findById(req.params.id)
  if (!user) fail(res, 404, 'User not found')
  if (await Booking.exists({ user: user._id, status: { $in: ACTIVE } })) {
    fail(res, 400, 'This user has upcoming bookings. Cancel them first')
  }
  await Promise.all([Pet.deleteMany({ owner: user._id }), Favorite.deleteMany({ user: user._id })])
  await user.deleteOne()
  res.json({ success: true, message: 'User deleted' })
})

const getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('service', 'name')
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
  res.json({ success: true, count: reviews.length, reviews })
})

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id)
  if (!review) fail(res, 404, 'Review not found')
  if (review.booking) {
    await Promise.all([
      unbump(Service, review.service, review.rating),
      unbump(Provider, review.provider, review.rating),
    ])
  }
  await review.deleteOne()
  res.json({ success: true, message: 'Review deleted' })
})

const getPets = asyncHandler(async (req, res) => {
  const pets = await Pet.find().select('-photo').populate('owner', 'name email').sort({ createdAt: -1 })
  res.json({ success: true, count: pets.length, pets })
})

const deletePet = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id)
  if (!pet) fail(res, 404, 'Pet not found')
  if (await Booking.exists({ pet: pet._id, status: { $in: ACTIVE } })) {
    fail(res, 400, `${pet.name} has upcoming bookings. Cancel them first`)
  }
  await pet.deleteOne()
  res.json({ success: true, message: 'Pet deleted' })
})

module.exports = {
  getServices, createService, updateService, deleteService,
  getProviders, createProvider, updateProvider, deleteProvider,
  getUsers, updateUserRole, deleteUser,
  getReviews, deleteReview,
  getPets, deletePet,
}