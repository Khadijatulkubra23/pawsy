const User = require('../models/User')
const Provider = require('../models/Provider')
const Service = require('../models/Service')
const Booking = require('../models/Booking')
const asyncHandler = require('../utils/asyncHandler')

const monthKeys = (n) => {
  const now = new Date()
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
}

const getStats = asyncHandler(async (req, res) => {
  const months = monthKeys(6)

  const [
    totalUsers, totalProviders, totalServices, totalBookings, pendingBookings,
    revenueAgg, monthly, popular, recentBookings, recentUsers,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Provider.countDocuments(),
    Service.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'pending' }),
    Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' }, date: { $gte: `${months[0]}-01` } } },
      {
        $group: {
          _id: { $substr: ['$date', 0, 7] },
          bookings: { $sum: 1 },
          revenue: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$price', 0] } },
        },
      },
    ]),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: '$service', bookings: { $sum: 1 } } },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } },
      { $unwind: '$service' },
      { $project: { bookings: 1, name: '$service.name' } },
    ]),
    Booking.find()
      .populate('user', 'name email')
      .populate('pet', 'name')
      .populate('service', 'name')
      .sort({ createdAt: -1 })
      .limit(6),
    User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(5),
  ])

  const byMonth = Object.fromEntries(monthly.map((m) => [m._id, m]))
  const chart = months.map((month) => ({
    month,
    bookings: byMonth[month]?.bookings || 0,
    revenue: byMonth[month]?.revenue || 0,
  }))

  res.json({
    success: true,
    stats: { totalUsers, totalProviders, totalServices, totalBookings, pendingBookings, revenue: revenueAgg[0]?.total || 0 },
    chart,
    popular,
    recentBookings,
    recentUsers,
  })
})

module.exports = { getStats }