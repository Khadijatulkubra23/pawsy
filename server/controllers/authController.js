const crypto = require('crypto')
const User = require('../models/User')
const asyncHandler = require('../utils/asyncHandler')
const generateToken = require('../utils/generateToken')
const sendEmail = require('../utils/sendEmail')

const userData = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  avatar: u.avatar,
  role: u.role,
})

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')
const clientUrl = () => process.env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '')
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body

  if (await User.findOne({ email })) {
    res.status(400)
    throw new Error('An account with this email already exists')
  }

  const user = await User.create({ name, email, password, phone })
  res.status(201).json({ success: true, token: generateToken(user._id), user: userData(user) })
})

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.matchPassword(password))) {
    res.status(401)
    throw new Error('Invalid email or password')
  }

  res.json({ success: true, token: generateToken(user._id), user: userData(user) })
})

const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: userData(req.user) })
})

const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email })

  if (user) {
    const token = crypto.randomBytes(32).toString('hex')
    user.resetPasswordToken = hashToken(token)
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000
    await user.save({ validateBeforeSave: false })

    const link = `${clientUrl()}/reset-password/${token}`
    const firstName = user.name.split(' ')[0]

    try {
      const sent = await sendEmail({
        to: user.email,
        subject: 'Reset your Pawsy password',
        text: `Hi ${firstName},\n\nUse this link to set a new password. It expires in 15 minutes:\n${link}\n\nIf you didn't ask for this, you can ignore this email.\n\nThe Pawsy team`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#3b2a26">
            <h2 style="margin:0 0 12px">Reset your password 🐾</h2>
            <p>Hi ${escapeHtml(firstName)},</p>
            <p>Use the button below to set a new password. The link expires in 15 minutes.</p>
            <p style="margin:24px 0"><a href="${link}" style="background:#e8736f;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Set new password</a></p>
            <p style="font-size:13px;color:#7d6a63">If the button doesn't work, paste this link into your browser:<br>${link}</p>
            <p style="font-size:13px;color:#7d6a63">If you didn't ask for this, you can safely ignore this email.</p>
          </div>`,
      })

      if (!sent) {
        if (process.env.NODE_ENV === 'production') console.error('Password reset email not sent: SMTP is not configured')
        else console.log(`\n🐾 Password reset link for ${user.email}:\n${link}\n`)
      }
    } catch (err) {
      console.error('Password reset email failed:', err.message)
      user.resetPasswordToken = undefined
      user.resetPasswordExpire = undefined
      await user.save({ validateBeforeSave: false })
    }
  }

  res.json({ success: true, message: 'If an account exists for that email, a reset link is on its way.' })
})

const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.body.token),
    resetPasswordExpire: { $gt: Date.now() },
  })

  if (!user) {
    res.status(400)
    throw new Error('This reset link is invalid or has expired. Please request a new one')
  }

  user.password = req.body.password
  user.resetPasswordToken = undefined
  user.resetPasswordExpire = undefined
  await user.save()

  res.json({ success: true, message: 'Your password has been updated. You can log in now.' })
})

module.exports = { register, login, getMe, forgotPassword, resetPassword }