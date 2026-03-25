const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

const envoyerEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"Restaurant" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    })
    console.log(`✅ Email envoyé à ${to}`)
  } catch (error) {
    console.error(`❌ Erreur email : ${error.message}`)
  }
}

module.exports = { envoyerEmail }