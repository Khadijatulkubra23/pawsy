const mongoose = require('mongoose')

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    contactEmail: { type: String, default: 'hello@pawsy.com', trim: true },
    phone: { type: String, default: '+92 300 1234567', trim: true },
    location: { type: String, default: 'Lahore, Punjab, Pakistan', trim: true },
    weekdayHours: { type: String, default: 'Mon – Sat: 9:00 AM – 7:00 PM', trim: true },
    sundayHours: { type: String, default: 'Sunday: 10:00 AM – 4:00 PM', trim: true },
    instagram: { type: String, default: 'https://instagram.com', trim: true },
    facebook: { type: String, default: 'https://facebook.com', trim: true },
    tiktok: { type: String, default: 'https://tiktok.com', trim: true },
    x: { type: String, default: 'https://x.com', trim: true },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Settings', settingsSchema)