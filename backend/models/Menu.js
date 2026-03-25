const mongoose = require('mongoose')

const menuSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  prix: { type: Number, required: true },
  categorie: {
    type: String,
    enum: ['entree', 'plat', 'dessert', 'boisson'],
    required: true
  },
  image: { type: String, default: '' },
  disponible: { type: Boolean, default: true },
  platDuJour: { type: Boolean, default: false }
}, { timestamps: true })

module.exports = mongoose.model('Menu', menuSchema)