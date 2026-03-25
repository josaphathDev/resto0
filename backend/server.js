const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const morgan = require('morgan')
const dotenv = require('dotenv')
const connectDB = require('./config/db')

// Routes
const authRoutes = require('./routes/auth.routes')
const menuRoutes = require('./routes/menu.routes')
const commandeRoutes = require('./routes/commande.routes')
const factureRoutes = require('./routes/facture.routes')
const paiementRoutes = require('./routes/paiement.routes')
const adminRoutes = require('./routes/admin.routes')

dotenv.config()
connectDB()

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: 'http://localhost:3000', methods: ['GET', 'POST'] }
})

// Middlewares
app.use(cors({ origin: 'http://localhost:3000' }))
app.use(express.json())
app.use(morgan('dev'))

// Rendre io accessible dans les controllers
app.set('io', io)

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/menus', menuRoutes)
app.use('/api/commandes', commandeRoutes)
app.use('/api/factures', factureRoutes)
app.use('/api/paiements', paiementRoutes)
app.use('/api/admin', adminRoutes)

// Socket.io — Suivi commande temps réel
io.on('connection', (socket) => {
  console.log('🟢 Client connecté :', socket.id)

  socket.on('rejoindre_commande', (commandeId) => {
    socket.join(commandeId)
    console.log(`Client a rejoint la room : ${commandeId}`)
  })

  socket.on('disconnect', () => {
    console.log('🔴 Client déconnecté :', socket.id)
  })
})

const PORT = process.env.PORT || 5000
server.listen(PORT, () => {
  console.log(`✅ Serveur lancé sur http://localhost:${PORT}`)
})