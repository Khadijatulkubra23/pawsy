const mongoose = require('mongoose')

const petSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, "Please enter your pet's name"], trim: true, maxlength: 40 },
    type: {
      type: String,
      required: [true, 'Please choose a pet type'],
      enum: { values: ['dog', 'cat', 'bird', 'rabbit', 'other'], message: 'Please choose a valid pet type' },
    },
    breed: { type: String, trim: true, maxlength: 60 },
    age: { type: Number, min: [0, 'Age cannot be negative'], max: [40, 'Please enter a realistic age'] },
    gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    weight: { type: Number, min: [0, 'Weight cannot be negative'], max: [150, 'Please enter a realistic weight'] },
    photo: { type: String, default: '' },
    medicalNotes: { type: String, trim: true, maxlength: 500 },
    allergies: { type: String, trim: true, maxlength: 300 },
    specialInstructions: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Pet', petSchema)