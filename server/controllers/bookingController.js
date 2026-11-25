const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Pet = require('../models/Pet')
const Service = require('../models/Service')
const asyncHandler = require('../utils/asyncHandler')

const ACTIVE = ['pending', 'confirmed']
const SLOT_TAKEN = 'Sorry, that time was just booked. Please pick another slot 🐾'

const populateOpts = [
  { path: 'user', select: 'name email' },
  { path: 'pet', select: 'name type photo' },
  { path: 'service', select: 'name category images' },
  { path: 'provider', select: 'name avatar location' },
]

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const fail = (res, code, message) => {
  res.status(code)
  throw new Error(message)
}

const slotTaken = (service, date, time, excludeId) =>
  Booking.exists({ service, date, time, status: { $in: ACTIVE }, ...(excludeId && { _id: { $ne: excludeId } }) })

const saveBooking = async (res, booking) => {
  try {
    await booking.save()
  } catch (err) {
    if (err.code === 11000) fail(res, 400, SLOT_TAKEN)
    throw err
  }
}

const getSlots = asyncHandler(async (req, res) => {
  const { service, date } = req.query
  if (!mongoose.isValidObjectId(service) || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
    fail(res, 400, 'A valid service and date are required')
  }
  const taken = await Booking.find({ service, date, status: { $in: ACTIVE } }).distinct('time')
  res.json({ success: true, taken })
})

const getBookings = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id }
  if (req.query.status) filter.status = req.query.status
  const bookings = await Booking.find(filter).populate(populateOpts).sort({ date: -1, createdAt: -1 })
  res.json({ success: true, count: bookings.length, bookings })
})

const createBooking = asyncHandler(async (req, res) => {
  const { pet: petId, service: serviceId, packageName, date, time, notes } = req.body

  const service = await Service.findById(serviceId)
  if (!service || !service.isActive) fail(res, 404, 'Service not found')

  const pet = await Pet.findOne({ _id: petId, owner: req.user._id })
  if (!pet) fail(res, 404, 'Please choose one of your pets')

  if (!service.timeSlots.includes(time)) fail(res, 400, 'That time slot is not available for this service')
  if (date < today()) fail(res, 400, 'Please choose a date that is not in the past')

  let pkg
  if (service.packages.length) {
    pkg = packageName ? service.packages.find((p) => p.name === packageName) : service.packages[0]
    if (!pkg) fail(res, 400, 'Please choose a valid package')
  }

  if (await slotTaken(service._id, date, time)) fail(res, 400, SLOT_TAKEN)

  const booking = new Booking({
    user: req.user._id,
    pet: pet._id,
    service: service._id,
    provider: service.provider,
    packageName: pkg ? pkg.name : '',
    price: pkg ? pkg.price : service.price,
    date,
    time,
    notes,
  })
  await saveBooking(res, booking)
  await booking.populate(populateOpts)

  res.status(201).json({ success: true, booking })
})

const updateBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
  if (!booking) fail(res, 404, 'Booking not found')

  const isAdmin = req.user.role === 'admin'
  if (!isAdmin && !booking.user.equals(req.user._id)) {
    fail(res, 403, 'You do not have permission to change this booking')
  }

  const { date, time, notes, status, paymentStatus } = req.body

  if (date || time) {
    if (!ACTIVE.includes(booking.status)) fail(res, 400, 'Only upcoming bookings can be rescheduled')
    const newDate = date || booking.date
    const newTime = time || booking.time
    const service = await Service.findById(booking.service)
    if (!service || !service.timeSlots.includes(newTime)) fail(res, 400, 'That time slot is not available for this service')
    if (newDate < today()) fail(res, 400, 'Please choose a date that is not in the past')
    if (await slotTaken(booking.service, newDate, newTime, booking._id)) fail(res, 400, SLOT_TAKEN)
    booking.date = newDate
    booking.time = newTime
  }

  if (notes !== undefined) booking.notes = notes
  if (isAdmin) {
    if (status) booking.status = status
    if (paymentStatus) booking.paymentStatus = paymentStatus
  }

  await saveBooking(res, booking)
  await booking.populate(populateOpts)
  res.json({ success: true, booking })
})

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
  if (!booking) fail(res, 404, 'Booking not found')

  if (req.user.role !== 'admin' && !booking.user.equals(req.user._id)) {
    fail(res, 403, 'You do not have permission to cancel this booking')
  }
  if (!ACTIVE.includes(booking.status)) fail(res, 400, `This booking is already ${booking.status}`)

  booking.status = 'cancelled'
  await booking.save()
  res.json({ success: true, message: 'Booking cancelled', booking })
})

module.exports = { getSlots, getBookings, createBooking, updateBooking, cancelBooking }