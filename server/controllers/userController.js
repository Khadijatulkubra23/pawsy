const User = require('../models/User')
const Pet = require('../models/Pet')
const Favorite = require('../models/Favorite')
const Booking = require('../models/Booking')
const asyncHandler = require('../utils/asyncHandler')

const userData = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  avatar: u.avatar,
  role: u.role,
})

const fail = (res, code, message) => {
  res.status(code)
  throw new Error(message)
}

const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: userData(req.user) })
})

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  user.name = req.body.name
  user.phone = req.body.phone || ''
  await user.save()
  res.json({ success: true, user: userData(user) })
})

const updateAvatar = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  user.avatar = req.body.avatar || ''
  await user.save()
  res.json({ success: true, user: userData(user) })
})

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(req.user._id).select('+password')

  if (!(await user.matchPassword(currentPassword))) fail(res, 400, 'Your current password is incorrect')
  if (currentPassword === newPassword) fail(res, 400, 'Your new password must be different from the current one')

  user.password = newPassword
  await user.save()
  res.json({ success: true, message: 'Password updated' })
})

const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password')

  if (user.role === 'admin') fail(res, 400, "Admin accounts can't be deleted from here")
  if (!(await user.matchPassword(req.body.password))) fail(res, 400, 'Incorrect password')
  if (await Booking.exists({ user: user._id, status: { $in: ['pending', 'confirmed'] } })) {
    fail(res, 400, 'You have upcoming bookings. Please cancel them first')
  }

  await Promise.all([Pet.deleteMany({ owner: user._id }), Favorite.deleteMany({ user: user._id })])
  await user.deleteOne()
  res.json({ success: true, message: 'Account deleted' })
})

module.exports = { getProfile, updateProfile, updateAvatar, changePassword, deleteAccount }