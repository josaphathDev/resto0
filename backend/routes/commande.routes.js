const express = require('express')
const router = express.Router()
const { creerCommande, getMesCommandes, getToutesCommandes, updateStatut } = require('../controllers/commande.controller')
const { proteger } = require('../middleware/auth.middleware')
const { autoriser } = require('../middleware/role.middleware')

router.post('/', proteger, autoriser('client'), creerCommande)
router.get('/mes-commandes', proteger, autoriser('client'), getMesCommandes)
router.get('/', proteger, autoriser('gerant', 'admin'), getToutesCommandes)
router.put('/:id/statut', proteger, autoriser('gerant', 'admin'), updateStatut)

module.exports = router