const express = require('express')
const router = express.Router()
const { getMenus, getPlatDuJour, getMenu, creerMenu, updateMenu, supprimerMenu } = require('../controllers/menu.controller')
const { proteger } = require('../middleware/auth.middleware')
const { autoriser } = require('../middleware/role.middleware')

router.get('/', getMenus)
router.get('/plat-du-jour', getPlatDuJour)
router.get('/:id', getMenu)
router.post('/', proteger, autoriser('gerant', 'admin'), creerMenu)
router.put('/:id', proteger, autoriser('gerant', 'admin'), updateMenu)
router.delete('/:id', proteger, autoriser('admin'), supprimerMenu)

module.exports = router