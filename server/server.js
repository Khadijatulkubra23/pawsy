require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const checkEnv = require('./config/env')
const connectDB = require('./config/db')
const { notFound, errorHandler } = require('./middleware/errorMiddleware')
const { apiLimiter, newsletterLimiter } = require('./middleware/rateLimiters')
const authRoutes = require('./routes/authRoutes')
const serviceRoutes = require('./routes/serviceRoutes')
const providerRoutes = require('./routes/providerRoutes')
const petRoutes = require('./routes/petRoutes')
const bookingRoutes = require('./routes/bookingRoutes')
const favoriteRoutes = require('./routes/favoriteRoutes')
const reviewRoutes = require('./routes/reviewRoutes')
const adminRoutes = require('./routes/adminRoutes')
const messageRoutes = require('./routes/messageRoutes')
const userRoutes = require('./routes/userRoutes')
const settingsRoutes = require('./routes/settingsRoutes')
const newsletterRoutes = require('./routes/newsletterRoutes')

checkEnv()

const app = express()
app.set('trust proxy', 1)

const origins = process.env.CLIENT_URL.split(',').map((s) => s.trim().replace(/\/$/, ''))

app.use(helmet())
app.use(cors({ origin: (origin, cb) => cb(null, !origin || origins.includes(origin)) }))
app.use(express.json({ limit: '120kb' }))

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Pawsy API 🐾 Try /api/health' })
})

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Pawsy API is running 🐾' })
})

app.use('/api', apiLimiter)

app.use('/api', async (req, res, next) => {
  try {
    await connectDB()
    next()
  } catch (err) {
    console.error('Database connection failed:', err.message)
    res.status(503)
    next(new Error('Database unavailable'))
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/providers', providerRoutes)
app.use('/api/pets', petRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/favorites', favoriteRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/users', userRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/newsletter', newsletterLimiter, newsletterRoutes)

app.use(notFound)
app.use(errorHandler)

if (!process.env.VERCEL) {
  connectDB().catch((err) => console.error(`MongoDB connection error: ${err.message}`))
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

module.exports = app