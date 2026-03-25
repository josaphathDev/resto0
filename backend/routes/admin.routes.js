const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Commande = require('../models/Commande')
const Menu = require('../models/Menu')
const { proteger } = require('../middleware/auth.middleware')
const { autoriser } = require('../middleware/role.middleware')

// Tous les users
router.get('/users', proteger, autoriser('admin'), async (req, res) => {
  const users = await User.find().select('-motDePasse')
  res.status(200).json(users)
})

// Activer / Désactiver un user
router.put('/users/:id/statut', proteger, autoriser('admin'), async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { actif: req.body.actif },
    { new: true }
  ).select('-motDePasse')
  res.status(200).json({ message: 'Statut mis à jour', user })
})

// Changer le rôle d'un user
router.put('/users/:id/role', proteger, autoriser('admin'), async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true }
  ).select('-motDePasse')
  res.status(200).json({ message: 'Rôle mis à jour', user })
})

// Statistiques dashboard admin
router.get('/stats', proteger, autoriser('admin'), async (req, res) => {
  const totalUsers = await User.countDocuments()
  const totalCommandes = await Commande.countDocuments()
  const totalMenus = await Menu.countDocuments()
  const commandesLivrees = await Commande.countDocuments({ statut: 'livre' })
  const chiffreAffaires = await Commande.aggregate([
    { $match: { statut: 'livre' } },
    { $group: { _id: null, total: { $sum: '$montantTotal' } } }
  ])

  res.status(200).json({
    totalUsers,
    totalCommandes,
    totalMenus,
    commandesLivrees,
    chiffreAffaires: chiffreAffaires[0]?.total || 0
  })
})

module.exports = router