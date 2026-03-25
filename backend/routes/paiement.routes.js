const express = require('express')
const router = express.Router()
const { initierPaiement, webhookPaiement } = require('../controllers/paiement.controller')
const { proteger } = require('../middleware/auth.middleware')

router.post('/initier', proteger, initierPaiement)
router.post('/webhook/:operateur', webhookPaiement)

module.exports = router