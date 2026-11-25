const mongoose = require('mongoose')

const providerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: [true, 'Provider name is required'], trim: true },
    categories: [{ type: String, enum: ['grooming', 'walking', 'boarding', 'sitting', 'veterinary', 'daycare'] }],
    tagline: { type: String, trim: true },
    description: { type: String, trim: true },
    avatar: { type: String, default: '' },
    location: { type: String, default: 'Lahore, PK' },
    startingPrice: { type: Number, min: 0, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    verified: { type: Boolean, default: true },
    availableToday: { type: Boolean, default: true },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Provider', providerSchema)