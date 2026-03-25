const axios = require('axios')
const Commande = require('../models/Commande')

// @POST /api/paiements/initier
const initierPaiement = async (req, res) => {
  try {
    const { commandeId, operateur, numero } = req.body

    const commande = await Commande.findById(commandeId)
    if (!commande) {
      return res.status(404).json({ message: 'Commande non trouvée' })
    }

    let reponse = null

    switch (operateur) {
      case 'wave':
        reponse = await initierWave(commande, numero)
        break
      case 'orange':
        reponse = await initierOrange(commande, numero)
        break
      case 'mtn':
        reponse = await initierMTN(commande, numero)
        break
      case 'moov':
        reponse = await initierMoov(commande, numero)
        break
      default:
        return res.status(400).json({ message: 'Opérateur non supporté' })
    }

    // Mettre à jour le paiement dans la commande
    await Commande.findByIdAndUpdate(commandeId, {
      'paiement.operateur': operateur,
      'paiement.reference': reponse.reference,
      'paiement.statut': 'en_attente'
    })

    res.status(200).json({ message: 'Paiement initié', reference: reponse.reference })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Wave
const initierWave = async (commande, numero) => {
  const response = await axios.post('https://api.wave.com/v1/checkout/sessions', {
    amount: commande.montantTotal,
    currency: 'XOF',
    client_reference: commande._id.toString(),
    phone_number: numero
  }, {
    headers: { Authorization: `Bearer ${process.env.WAVE_API_KEY}` }
  })
  return { reference: response.data.id }
}

// Orange Money
const initierOrange = async (commande, numero) => {
  const response = await axios.post('https://api.orange.com/orange-money-webpay/v1/webpayment', {
    merchant_key: process.env.ORANGE_API_KEY,
    currency: 'XOF',
    order_id: commande._id.toString(),
    amount: commande.montantTotal,
    return_url: 'http://localhost:3000/commande/succes',
    cancel_url: 'http://localhost:3000/commande/annule',
    notif_url: 'http://localhost:5000/api/paiements/webhook/orange',
    lang: 'fr',
    reference: numero
  })
  return { reference: response.data.pay_token }
}

// MTN MoMo
const initierMTN = async (commande, numero) => {
  const response = await axios.post(
    'https://sandbox.momodeveloper.mtn.com/collection/v1_0/requesttopay',
    {
      amount: commande.montantTotal.toString(),
      currency: 'XOF',
      externalId: commande._id.toString(),
      payer: { partyIdType: 'MSISDN', partyId: numero },
      payerMessage: 'Paiement commande restaurant',
      payeeNote: 'Commande restaurant'
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.MTN_API_KEY}`,
        'X-Reference-Id': commande._id.toString(),
        'X-Target-Environment': 'sandbox'
      }
    }
  )
  return { reference: commande._id.toString() }
}

// Moov Money
const initierMoov = async (commande, numero) => {
  const response = await axios.post('https://api.moov-africa.bj/v1/paiement', {
    montant: commande.montantTotal,
    devise: 'XOF',
    reference: commande._id.toString(),
    telephone: numero,
    description: 'Commande restaurant'
  }, {
    headers: { Authorization: `Bearer ${process.env.MOOV_API_KEY}` }
  })
  return { reference: response.data.reference }
}

// @POST /api/paiements/webhook/:operateur
const webhookPaiement = async (req, res) => {
  try {
    const { operateur } = req.params
    const { reference, statut } = req.body

    const commande = await Commande.findOneAndUpdate(
      { 'paiement.reference': reference },
      { 'paiement.statut': statut === 'SUCCESS' ? 'paye' : 'echoue' },
      { new: true }
    )

    // Notifier en temps réel
    const io = req.app.get('io')
    if (commande) {
      io.to(commande._id.toString()).emit('paiement_statut', {
        statut: commande.paiement.statut,
        commandeId: commande._id
      })
    }

    res.status(200).json({ message: 'Webhook reçu' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { initierPaiement, webhookPaiement }