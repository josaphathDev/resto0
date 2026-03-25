const mongoose = require('mongoose')

const commandeSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plats: [
    {
      plat: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu' },
      quantite: { type: Number, required: true },
      prix: { type: Number, required: true }
    }
  ],
  montantTotal: { type: Number, required: true },
  adresseLivraison: { type: String, required: true },
  statut: {
    type: String,
    enum: ['en_attente', 'en_preparation', 'en_route', 'livre', 'annule'],
    default: 'en_attente'
  },
  paiement: {
    operateur: { type: String, enum: ['wave', 'orange', 'mtn', 'moov'] },
    statut: { type: String, enum: ['en_attente', 'paye', 'echoue'], default: 'en_attente' },
    reference: { type: String, default: '' }
  }
}, { timestamps: true })

module.exports = mongoose.model('Commande', commandeSchema)