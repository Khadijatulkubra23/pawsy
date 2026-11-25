const mongoose = require('mongoose')

const cache = global.__mongoose || (global.__mongoose = { conn: null, promise: null })

const connectDB = async () => {
  if (cache.conn) return cache.conn

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
      .then((m) => {
        console.log(`MongoDB connected: ${m.connection.host}`)
        return m
      })
  }

  try {
    cache.conn = await cache.promise
  } catch (err) {
    cache.promise = null
    throw err
  }
  return cache.conn
}

module.exports = connectDB