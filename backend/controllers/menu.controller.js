const Menu = require('../models/Menu')

// @GET /api/menus
const getMenus = async (req, res) => {
  try {
    const { categorie, disponible } = req.query
    const filtre = {}

    if (categorie) filtre.categorie = categorie
    if (disponible !== undefined) filtre.disponible = disponible === 'true'

    const menus = await Menu.find(filtre).sort({ createdAt: -1 })
    res.status(200).json(menus)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @GET /api/menus/plat-du-jour
const getPlatDuJour = async (req, res) => {
  try {
    const plats = await Menu.find({ platDuJour: true, disponible: true })
    res.status(200).json(plats)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @GET /api/menus/:id
const getMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id)
    if (!menu) {
      return res.status(404).json({ message: 'Plat non trouvé' })
    }
    res.status(200).json(menu)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @POST /api/menus
const creerMenu = async (req, res) => {
  try {
    const menu = await Menu.create(req.body)
    res.status(201).json({ message: 'Plat créé avec succès', menu })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @PUT /api/menus/:id
const updateMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!menu) {
      return res.status(404).json({ message: 'Plat non trouvé' })
    }
    res.status(200).json({ message: 'Plat mis à jour', menu })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @DELETE /api/menus/:id
const supprimerMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.id)
    if (!menu) {
      return res.status(404).json({ message: 'Plat non trouvé' })
    }
    res.status(200).json({ message: 'Plat supprimé avec succès' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { getMenus, getPlatDuJour, getMenu, creerMenu, updateMenu, supprimerMenu }