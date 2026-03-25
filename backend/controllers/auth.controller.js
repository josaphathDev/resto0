const User = require('../models/User')
const jwt = require('jsonwebtoken')
const { envoyerEmail } = require('../services/email.service')

// Générer token JWT
const genererToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  })
}

// @POST /api/auth/register
const register = async (req, res) => {
  try {
    const { nom, email, telephone, motDePasse, adresse } = req.body

    // Vérifier si l'email existe déjà
    const userExiste = await User.findOne({ email })
    if (userExiste) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' })
    }

    const user = await User.create({ nom, email, telephone, motDePasse, adresse })

    // Email de bienvenue
    await envoyerEmail({
      to: email,
      subject: 'Bienvenue sur notre restaurant !',
      html: `
        <h2>Bonjour ${nom} 👋</h2>
        <p>Votre compte a été créé avec succès.</p>
        <p>Bonne commande !</p>
      `
    })

    res.status(201).json({
      message: 'Compte créé avec succès',
      token: genererToken(user._id),
      user: {
        id: user._id,
        nom: user.nom,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, motDePasse } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' })
    }

    if (!user.actif) {
      return res.status(403).json({ message: 'Compte désactivé, contactez l\'admin' })
    }

    const motDePasseValide = await user.comparerMotDePasse(motDePasse)
    if (!motDePasseValide) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' })
    }

    res.status(200).json({
      message: 'Connexion réussie',
      token: genererToken(user._id),
      user: {
        id: user._id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        telephone: user.telephone
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @GET /api/auth/profil
const getProfil = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-motDePasse')
    res.status(200).json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// @PUT /api/auth/profil
const updateProfil = async (req, res) => {
  try {
    const { nom, telephone, adresse } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { nom, telephone, adresse },
      { new: true }
    ).select('-motDePasse')

    res.status(200).json({ message: 'Profil mis à jour', user })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { register, login, getProfil, updateProfil }