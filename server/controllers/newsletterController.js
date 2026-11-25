const Subscriber = require('../models/Subscriber')
const asyncHandler = require('../utils/asyncHandler')

const subscribe = asyncHandler(async (req, res) => {
  try {
    await Subscriber.findOneAndUpdate({ email: req.body.email }, {}, { upsert: true, setDefaultsOnInsert: true })
  } catch (err) {
    if (err.code !== 11000) throw err
  }
  res.status(201).json({ success: true, message: "You're subscribed!" })
})

module.exports = { subscribe }