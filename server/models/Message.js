const mongoose = require('mongoose')

const replySchema = new mongoose.Schema(
  {
    from: { type: String, enum: ['user', 'admin'], required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
)

const messageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, required: [true, 'Please enter your name'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Please enter your email'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    phone: { type: String, trim: true, maxlength: 20 },
    petName: { type: String, trim: true, maxlength: 40 },
    subject: { type: String, required: [true, 'Please enter a subject'], trim: true, maxlength: 120 },
    message: { type: String, required: [true, 'Please write a message'], trim: true, minlength: 10, maxlength: 1000 },
    replies: [replySchema],
    read: { type: Boolean, default: false },
    userUnread: { type: Boolean, default: false },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Message', messageSchema)