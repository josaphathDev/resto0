const Commande = require('../models/Commande')
const Facture = require('../models/Facture')
const Menu = require('../models/Menu')
const { envoyerEmail } = require('../services/email.service')
const { genererFacturePDF } = require('../services/pdf.service')

// @POST /api/commandes
const creerCommande = async (req, res) => {
  try {
    const { plats, adresseLivraison, paiement } = req.body

    // Calculer le montant total
    let montantTotal = 0
    const platsDetails = []

    for (const item of plats) {
      const plat = await Menu.findById(item.platId)
      if (!plat || !plat.disponible) {
        return res.status(400).json({ message: `Plat ${item.platId} non disponible` })
      }
      montantTotal += plat.prix * item.quantite
      platsDetails.push({ plat: plat._id, quantite: item.quantite, prix: plat.prix })
    }

    const commande = await Commande.create({
      client: req.user._id,
      plats: platsDetails,
      montantTotal,
      adresseLivraison,
      paiement
    })

    // Notifier le gérant en temps réel
    const io = req.app.get('io')
    io.emit('nouvelle_commande', commande)

    // Email de confirmation au client
    await envoyerEmail({
      to: req.user.email,
      subject: 'Commande confirmée !',
      html: `
        <h2>Bonjour ${req.user.nom} 👋</h2>
        <p>Votre commande a été reçue avec succès.</p>
        <p><strong>Montant total : ${montantTotal} FCFA</strong></p>
        <p>Nous préparons votre commande !</p>
      `
    })

    res.status(201).json({ message: 'Commande créée avec succès', commande })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @GET /api/commandes/mes-commandes
const getMesCommandes = async (req, res) => {
  try {
    const commandes = await Commande.find({ client: req.user._id })
      .populate('plats.plat', 'nom prix image')
      .sort({ createdAt: -1 })
    res.status(200).json(commandes)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @GET /api/commandes
const getToutesCommandes = async (req, res) => {
  try {
    const commandes = await Commande.find()
      .populate('client', 'nom email telephone')
      .populate('plats.plat', 'nom prix')
      .sort({ createdAt: -1 })
    res.status(200).json(commandes)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @PUT /api/commandes/:id/statut
const updateStatut = async (req, res) => {
  try {
    const { statut } = req.body
    const commande = await Commande.findByIdAndUpdate(
      req.params.id,
      { statut },
      { new: true }
    ).populate('client', 'nom email')

    if (!commande) {
      return res.status(404).json({ message: 'Commande non trouvée' })
    }

    // Notifier le client en temps réel
    const io = req.app.get('io')
    io.to(req.params.id).emit('statut_commande', { statut, commandeId: req.params.id })

    // Si commande livrée → générer facture PDF
    if (statut === 'livre') {
      const facture = await Facture.create({
        commande: commande._id,
        client: commande.client._id,
        montant: commande.montantTotal
      })

      const commandeComplete = await Commande.findById(commande._id)
        .populate('plats.plat', 'nom prix')

      const pdfPath = await genererFacturePDF(facture, commandeComplete, commande.client)

      await Facture.findByIdAndUpdate(facture._id, {
        pdfUrl: pdfPath,
        emailEnvoye: true
      })

      // Email avec info facture
      await envoyerEmail({
        to: commande.client.email,
        subject: `Facture ${facture.numero}`,
        html: `
          <h2>Merci pour votre commande ! 🎉</h2>
          <p>Votre facture N° <strong>${facture.numero}</strong> est disponible.</p>
          <p>Montant payé : <strong>${facture.montant} FCFA</strong></p>
        `
      })
    }

    res.status(200).json({ message: 'Statut mis à jour', commande })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { creerCommande, getMesCommandes, getToutesCommandes, updateStatut }