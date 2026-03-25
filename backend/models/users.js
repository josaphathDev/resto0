const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  telephone: { type: String, required: true },
  motDePasse: { type: String, required: true },
  role: {
    type: String,
    enum: ['client', 'gerant', 'admin'],
    default: 'client'
  },
  adresse: { type: String, default: '' },
  actif: { type: Boolean, default: true }
}, { timestamps: true })

// Hash mot de passe avant sauvegarde
userSchema.pre('save', async function (next) {
  if (!this.isModified('motDePasse')) return next()
  this.motDePasse = await bcrypt.hash(this.motDePasse, 12)
  next()
})

// Comparer mot de passe
userSchema.methods.comparerMotDePasse = async function (motDePasse) {
  return await bcrypt.compare(motDePasse, this.motDePasse)
}

module.exports = mongoose.model('User', userSchema)