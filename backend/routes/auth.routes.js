const express = require('express')
const router = express.Router()
const { register, login, getProfil, updateProfil } = require('../controllers/auth.controller')
const { proteger } = require('../middleware/auth.middleware')

router.post('/register', register)
router.post('/login', login)
router.get('/profil', proteger, getProfil)
router.put('/profil', proteger, updateProfil)

module.exports = router