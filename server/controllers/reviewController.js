const Review = require('../models/Review')
const Booking = require('../models/Booking')
const Service = require('../models/Service')
const Provider = require('../models/Provider')
const asyncHandler = require('../utils/asyncHandler')

const displayName = (full) => {
  const [first, last] = full.trim().split(/\s+/)
  return last ? `${first} ${last[0].toUpperCase()}.` : first
}

const bump = async (Model, id, rating) => {
  const doc = await Model.findById(id)
  if (!doc) return
  const total = doc.rating * doc.numReviews + rating
  doc.numReviews += 1
  doc.rating = Math.round((total / doc.numReviews) * 100) / 100
  await doc.save()
}

const getReviews = asyncHandler(async (req, res) => {
  const { service, provider } = req.query
  const page = Math.max(parseInt(req.query.page) || 1, 1)
  const limit = Math.min(parseInt(req.query.limit) || 9, 50)

  const filter = {}
  if (service) filter.service = service
  if (provider) filter.provider = provider

  const total = await Review.countDocuments(filter)
  const reviews = await Review.find(filter)
    .select('-user -booking')
    .populate('service', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), reviews })
})

const createReview = asyncHandler(async (req, res) => {
  const { booking: bookingId, rating, comment } = req.body

  const booking = await Booking.findOne({ _id: bookingId, user: req.user._id }).populate('pet', 'name')
  if (!booking) {
    res.status(404)
    throw new Error('Booking not found')
  }
  if (booking.status !== 'completed') {
    res.status(400)
    throw new Error('You can review a service once it has been completed')
  }
  if (booking.reviewed) {
    res.status(400)
    throw new Error('You have already reviewed this booking')
  }

  let review
  try {
    review = await Review.create({
      user: req.user._id,
      booking: booking._id,
      service: booking.service,
      provider: booking.provider,
      name: displayName(req.user.name),
      petName: booking.pet?.name,
      rating: Number(rating),
      comment,
    })
  } catch (err) {
    if (err.code === 11000) {
      res.status(400)
      throw new Error('You have already reviewed this booking')
    }
    throw err
  }

  await Promise.all([
    bump(Service, booking.service, review.rating),
    bump(Provider, booking.provider, review.rating),
  ])
  booking.reviewed = true
  await booking.save()

  res.status(201).json({ success: true, review })
})

module.exports = { getReviews, createReview }