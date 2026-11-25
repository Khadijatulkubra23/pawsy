const Settings = require('../models/Settings')
const asyncHandler = require('../utils/asyncHandler')
const pick = require('../utils/pick')

const fields = ['contactEmail', 'phone', 'location', 'weekdayHours', 'sundayHours', 'instagram', 'facebook', 'tiktok', 'x']

const load = () => Settings.findOneAndUpdate({ key: 'site' }, {}, { upsert: true, new: true, setDefaultsOnInsert: true })

const getSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, settings: await load() })
})

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await load()
  Object.assign(settings, pick(req.body, fields))
  await settings.save()
  res.json({ success: true, settings })
})

module.exports = { getSettings, updateSettings }