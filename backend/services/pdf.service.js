const PDFDocument = require('pdfkit')
const fs = require('fs')
const path = require('path')

const genererFacturePDF = (facture, commande, client) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument()
    const dossier = path.join(__dirname, '../uploads/factures')

    if (!fs.existsSync(dossier)) fs.mkdirSync(dossier, { recursive: true })

    const fichier = path.join(dossier, `${facture.numero}.pdf`)
    const stream = fs.createWriteStream(fichier)

    doc.pipe(stream)

    // En-tête
    doc.fontSize(20).text('RESTAURANT', { align: 'center' })
    doc.fontSize(14).text(`Facture N° ${facture.numero}`, { align: 'center' })
    doc.moveDown()

    // Infos client
    doc.fontSize(12).text(`Client : ${client.nom}`)
    doc.text(`Email : ${client.email}`)
    doc.text(`Téléphone : ${client.telephone}`)
    doc.text(`Adresse : ${commande.adresseLivraison}`)
    doc.moveDown()

    // Tableau des plats
    doc.text('Détail de la commande :', { underline: true })
    doc.moveDown(0.5)

    commande.plats.forEach((item) => {
      doc.text(
        `${item.plat.nom} x${item.quantite} — ${item.prix * item.quantite} FCFA`
      )
    })

    doc.moveDown()
    doc.fontSize(14).text(`Total : ${facture.montant} FCFA`, { bold: true })
    doc.moveDown()
    doc.fontSize(10).text(`Date : ${new Date().toLocaleDateString('fr-FR')}`)

    doc.end()

    stream.on('finish', () => resolve(fichier))
    stream.on('error', reject)
  })
}

module.exports = { genererFacturePDF }