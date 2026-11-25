const Pet = require('../models/Pet')
const Booking = require('../models/Booking')
const asyncHandler = require('../utils/asyncHandler')

const fields = ['name', 'type', 'breed', 'age', 'gender', 'weight', 'photo', 'medicalNotes', 'allergies', 'specialInstructions']
const pick = (body) => Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]))

const findOwnPet = async (req, res) => {
  const pet = await Pet.findOne({ _id: req.params.id, owner: req.user._id })
  if (!pet) {
    res.status(404)
    throw new Error('Pet not found')
  }
  return pet
}

const getPets = asyncHandler(async (req, res) => {
  const pets = await Pet.find({ owner: req.user._id }).sort({ createdAt: -1 })
  res.json({ success: true, count: pets.length, pets })
})

const getPet = asyncHandler(async (req, res) => {
  res.json({ success: true, pet: await findOwnPet(req, res) })
})

const createPet = asyncHandler(async (req, res) => {
  const pet = await Pet.create({ ...pick(req.body), owner: req.user._id })
  res.status(201).json({ success: true, pet })
})

const updatePet = asyncHandler(async (req, res) => {
  const pet = await findOwnPet(req, res)
  Object.assign(pet, pick(req.body))
  await pet.save()
  res.json({ success: true, pet })
})

const deletePet = asyncHandler(async (req, res) => {
  const pet = await findOwnPet(req, res)
  const active = await Booking.exists({ pet: pet._id, status: { $in: ['pending', 'confirmed'] } })
  if (active) {
    res.status(400)
    throw new Error(`${pet.name} has upcoming bookings. Please cancel them first`)
  }
  await pet.deleteOne()
  res.json({ success: true, message: 'Pet deleted' })
})

module.exports = { getPets, getPet, createPet, updatePet, deletePet }