const mongoose = require('mongoose')

const factureSchema = new mongoose.Schema({
  commande: { type: mongoose.Schema.Types.ObjectId, ref: 'Commande', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  numero: { type: String, unique: true },
  montant: { type: Number, required: true },
  pdfUrl: { type: String, default: '' },
  emailEnvoye: { type: Boolean, default: false }
}, { timestamps: true })

// Générer numéro facture automatiquement
factureSchema.pre('save', async function (next) {
  if (!this.numero) {
    const date = new Date()
    const timestamp = date.getTime()
    this.numero = `FACT-${date.getFullYear()}-${timestamp}`
  }
  next()
})

module.exports = mongoose.model('Facture', factureSchema)