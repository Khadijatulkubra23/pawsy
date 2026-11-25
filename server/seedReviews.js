require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const Service = require('./models/Service')
const Review = require('./models/Review')

const samples = [
  { service: 'Professional Grooming', name: 'Sarah M.', petName: 'Luna', rating: 5, comment: 'Pawsy made finding a groomer so easy. Luna came home looking adorable and happy!' },
  { service: 'Pet Sitting', name: 'James T.', petName: 'Max', rating: 5, comment: 'The pet sitting service was amazing! Our dog felt so comfortable and well cared for.' },
  { service: 'Dog Walking', name: 'Ayesha K.', petName: 'Bella', rating: 5, comment: 'Super easy booking process and great communication. Highly recommend!' },
  { service: 'Pet Boarding', name: 'Hira S.', petName: 'Coco', rating: 5, comment: 'Coco was spoiled with cuddles the whole weekend, and we got photo updates every day.' },
  { service: 'Veterinary Care', name: 'Omar R.', petName: 'Rocky', rating: 4, comment: 'Dr. Ayesha was gentle and thorough, and explained everything clearly.' },
  { service: 'Pet Daycare', name: 'Zara A.', petName: 'Mochi', rating: 5, comment: 'Mochi comes home happily exhausted every time. The staff clearly love animals.' },
  { service: 'Professional Grooming', name: 'Daniyal H.', petName: 'Buddy', rating: 5, comment: 'Booked the Premium Grooming and the result was fantastic. Buddy smells amazing!' },
  { service: 'Dog Walking', name: 'Maryam F.', petName: 'Simba', rating: 4, comment: 'Reliable walkers who always show up on time. Simba gets so excited to see them.' },
]

const run = async () => {
  await connectDB()
  const services = await Service.find()
  const byName = Object.fromEntries(services.map((s) => [s.name, s]))

  await Review.deleteMany({ user: { $exists: false } })

  const docs = samples
    .filter((s) => byName[s.service])
    .map(({ service, ...rest }) => ({ ...rest, service: byName[service]._id, provider: byName[service].provider }))

  await Review.insertMany(docs)
  console.log(`Added ${docs.length} sample reviews 💗`)
  await mongoose.disconnect()
}

run()