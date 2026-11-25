const nodemailer = require('nodemailer')

let transporter

const getTransporter = () => {
  if (!process.env.SMTP_HOST) return null
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  }
  return transporter
}

const sendEmail = async ({ to, subject, text, html }) => {
  const mailer = getTransporter()
  if (!mailer) return false
  await mailer.sendMail({
    from: process.env.EMAIL_FROM || `Pawsy <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  })
  return true
}

module.exports = sendEmail