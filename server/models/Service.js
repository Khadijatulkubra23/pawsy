const mongoose = require('mongoose')

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    features: [String],
  },
  { _id: false }
)

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Service name is required'], trim: true },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['grooming', 'walking', 'boarding', 'sitting', 'veterinary', 'daycare'],
    },
    shortDescription: { type: String, trim: true, maxlength: 120 },
    description: { type: String, trim: true },
    images: [String],
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
    packages: [packageSchema],
    price: { type: Number, required: [true, 'Starting price is required'], min: [0, 'Price cannot be negative'] },
    location: { type: String, default: 'Lahore, PK' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    timeSlots: {
      type: [String],
      default: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Service', serviceSchema)