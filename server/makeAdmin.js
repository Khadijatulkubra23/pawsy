require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const User = require('./models/User')

const run = async () => {
  const email = (process.argv[2] || '').trim().toLowerCase()
  if (!email) {
    console.log('Usage: node makeAdmin.js you@example.com')
    process.exit(1)
  }
  await connectDB()
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true })
  console.log(user ? `${user.email} is now an admin 🐾` : `No user found with email ${email}`)
  await mongoose.disconnect()
}

run()