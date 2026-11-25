require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const Provider = require('./models/Provider')
const Service = require('./models/Service')

const img = (name) => `/images/${name}.jpg`

const providers = [
  { name: 'Milo & Co. Grooming', categories: ['grooming'], tagline: 'Bathing · Nail Care · Spa', description: 'Gentle, pet-safe grooming by certified stylists who treat every pet like family.', avatar: img('provider-milo'), startingPrice: 25, rating: 4.9, numReviews: 128 },
  { name: 'Happy Paws Boarding', categories: ['boarding', 'sitting', 'daycare'], tagline: 'Boarding · Sitting · Daycare', description: 'A cozy home environment with round-the-clock supervision and lots of cuddles.', avatar: img('provider-happy-paws'), startingPrice: 20, rating: 4.8, numReviews: 86 },
  { name: 'Dr. Ayesha Vet Care', categories: ['veterinary'], tagline: 'Veterinary · Wellness', description: 'Experienced veterinarian offering checkups, vaccinations and preventive care.', avatar: img('provider-vet'), startingPrice: 40, rating: 4.9, numReviews: 112 },
  { name: 'Paws & Play Walks', categories: ['walking', 'sitting'], tagline: 'Walking · Sitting', description: 'Energetic, reliable walkers who keep your dog happy and healthy.', avatar: img('provider-walks'), startingPrice: 15, rating: 4.7, numReviews: 74 },
]

const buildServices = (p) => [
  {
    name: 'Professional Grooming', category: 'grooming', provider: p[0]._id, price: 25, rating: 4.9, numReviews: 335,
    shortDescription: 'Baths, haircuts, nail trims and spa treatments.',
    description: 'Keep your pet clean, fresh and happy with our professional grooming service. We use gentle, pet-safe products and handle every pet with patience and care.',
    images: [img('grooming-1'), img('grooming-2'), img('grooming-3'), img('grooming-4')],
    packages: [
      { name: 'Basic Grooming', price: 25, features: ['Bath', 'Drying', 'Brushing', 'Nail trim'] },
      { name: 'Premium Grooming', price: 45, features: ['Everything in Basic', 'Haircut', 'Ear cleaning', 'Teeth cleaning'] },
    ],
  },
  {
    name: 'Pet Sitting', category: 'sitting', provider: p[1]._id, price: 20, rating: 4.8, numReviews: 96,
    shortDescription: "Reliable care while you're away.",
    description: 'Caring sitters look after your pet in the comfort of their own home, with updates and photos along the way.',
    images: [img('sitting-1'), img('sitting-2')],
    packages: [
      { name: 'Half-Day Sitting', price: 20, features: ['4 hours of care', 'Feeding', 'Play time'] },
      { name: 'Full-Day Sitting', price: 35, features: ['8 hours of care', 'Feeding', 'Walks', 'Photo updates'] },
    ],
  },
  {
    name: 'Dog Walking', category: 'walking', provider: p[3]._id, price: 15, rating: 4.8, numReviews: 74,
    shortDescription: 'Fun, safe and active walks.',
    description: 'Daily walks tailored to your dog’s energy level, with fresh water and a wipe-down after.',
    images: [img('walking-1'), img('walking-2')],
    packages: [
      { name: '30-Minute Walk', price: 15, features: ['Solo walk', 'Fresh water', 'Wipe-down'] },
      { name: '60-Minute Walk', price: 25, features: ['Extended walk', 'Play time', 'Fresh water', 'Wipe-down'] },
    ],
  },
  {
    name: 'Pet Boarding', category: 'boarding', provider: p[1]._id, price: 30, rating: 4.9, numReviews: 102,
    shortDescription: 'A cozy home away from home.',
    description: 'Comfortable overnight stays with cozy bedding, regular meals and plenty of attention.',
    images: [img('boarding-1'), img('boarding-2')],
    packages: [
      { name: 'Standard Stay', price: 30, features: ['Overnight stay', 'Meals', 'Daily walks'] },
      { name: 'Deluxe Stay', price: 50, features: ['Private room', 'Meals', 'Walks', 'Play sessions', 'Photo updates'] },
    ],
  },
  {
    name: 'Veterinary Care', category: 'veterinary', provider: p[2]._id, price: 40, rating: 4.9, numReviews: 112,
    shortDescription: 'Professional wellness and medical support.',
    description: 'Complete checkups, vaccinations and preventive care from a caring, experienced vet.',
    images: [img('vet-1'), img('vet-2')],
    packages: [
      { name: 'Wellness Checkup', price: 40, features: ['Physical exam', 'Weight check', 'Health advice'] },
      { name: 'Checkup + Vaccines', price: 70, features: ['Everything in Checkup', 'Core vaccinations', 'Health record'] },
    ],
  },
  {
    name: 'Pet Daycare', category: 'daycare', provider: p[1]._id, price: 30, rating: 4.8, numReviews: 88,
    shortDescription: 'Safe social play and supervised activities.',
    description: 'A fun, supervised day of play and socializing, so your pet comes home happy and tired.',
    images: [img('daycare-1'), img('daycare-2')],
    packages: [
      { name: 'Half-Day Daycare', price: 30, features: ['5 hours of play', 'Snack', 'Supervised activities'] },
      { name: 'Full-Day Daycare', price: 50, features: ['10 hours of play', 'Lunch', 'Nap time', 'Photo updates'] },
    ],
  },
]

const seed = async () => {
  await connectDB()
  await Service.deleteMany()
  await Provider.deleteMany()
  const created = await Provider.insertMany(providers)
  await Service.insertMany(buildServices(created))
  console.log('Seeded providers and services 🐾')
  await mongoose.disconnect()
}

seed()