const Message = require('../models/Message')
const asyncHandler = require('../utils/asyncHandler')
const pick = require('../utils/pick')

const quiet = { new: true, timestamps: false }

const fail = (res, code, message) => {
  res.status(code)
  throw new Error(message)
}

const createMessage = asyncHandler(async (req, res) => {
  const data = pick(req.body, ['name', 'email', 'phone', 'petName', 'subject', 'message'])
  await Message.create({ ...data, user: req.user?._id })
  res.status(201).json({ success: true, message: "Thanks! We'll get back to you soon." })
})

const getMine = asyncHandler(async (req, res) => {
  const threads = await Message.find({ user: req.user._id }).sort({ updatedAt: -1 })
  res.json({ success: true, count: threads.length, threads })
})

const createMine = asyncHandler(async (req, res) => {
  const thread = await Message.create({
    user: req.user._id,
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone,
    subject: req.body.subject,
    message: req.body.message,
  })
  res.status(201).json({ success: true, thread })
})

const replyMine = asyncHandler(async (req, res) => {
  const thread = await Message.findOne({ _id: req.params.id, user: req.user._id })
  if (!thread) fail(res, 404, 'Message not found')
  thread.replies.push({ from: 'user', text: req.body.text })
  thread.read = false
  await thread.save()
  res.json({ success: true, thread })
})

const markSeen = asyncHandler(async (req, res) => {
  const thread = await Message.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { userUnread: false }, quiet)
  if (!thread) fail(res, 404, 'Message not found')
  res.json({ success: true, thread })
})

const getMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find().sort({ updatedAt: -1 })
  res.json({ success: true, count: messages.length, messages })
})

const replyAdmin = asyncHandler(async (req, res) => {
  const thread = await Message.findById(req.params.id)
  if (!thread) fail(res, 404, 'Message not found')
  if (!thread.user) fail(res, 400, "This sender isn't a Pawsy member. Please reply by email")
  thread.replies.push({ from: 'admin', text: req.body.text })
  thread.read = true
  thread.userUnread = true
  await thread.save()
  res.json({ success: true, thread })
})

const markRead = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndUpdate(req.params.id, { read: true }, quiet)
  if (!message) fail(res, 404, 'Message not found')
  res.json({ success: true, message })
})

const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id)
  if (!message) fail(res, 404, 'Message not found')
  res.json({ success: true, message: 'Message deleted' })
})

module.exports = {
  createMessage, getMine, createMine, replyMine, markSeen,
  getMessages, replyAdmin, markRead, deleteMessage,
}