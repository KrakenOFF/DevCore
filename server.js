const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configurar transporte de email
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD // Usar contraseña de aplicación
  }
});

// Ruta para enviar email
app.post('/api/send-email', async (req, res) => {
  try {
    const { name, email, phone, company, service, message, timestamp } = req.body;

    // Validaciones básicas
    if (!name || !email || !message || !service) {
      return res.status(400).json({
        success: false,
        error: 'Campos requeridos faltantes'
      });
    }

    // Email al cliente
    const clientMailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '✅ Hemos recibido tu mensaje - DevCore',
      html: `
        <div style="font-family: Poppins, Arial; background: linear-gradient(135deg, #0b0c2a 0%, #050612 100%); padding: 40px; color: white;">
          <div style="max-width: 600px; margin: 0 auto;">
            <h2 style="color: #00e0ff; margin-bottom: 20px;">¡Gracias por tu mensaje!</h2>
            <p>Hola <strong>${name}</strong>,</p>
            <p>Hemos recibido tu solicitud correctamente. Nuestro equipo revisará tu proyecto y te contactará en un máximo de <strong>24 horas</strong>.</p>
            
            <div style="background: rgba(0, 224, 255, 0.1); padding: 20px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #00e0ff;">
              <h3 style="color: #00e0ff; margin-top: 0;">Detalles de tu solicitud:</h3>
              <p><strong>Servicio:</strong> ${service}</p>
              <p><strong>Empresa:</strong> ${company || 'No especificada'}</p>
              <p><strong>Teléfono:</strong> ${phone || 'No proporcionado'}</p>
            </div>

            <p>Mientras tanto, puedes:</p>
            <ul>
              <li>Visitanos en nuestro sitio web</li>
              <li>Contáctanos por WhatsApp: <a href="https://wa.me/573001234567" style="color: #00e0ff;">+57 300 123 4567</a></li>
              <li>Envianos un email a: <a href="mailto:info@devcore.co" style="color: #00e0ff;">info@devcore.co</a></li>
            </ul>

            <p style="margin-top: 30px; color: #b0b0c3; font-size: 0.9rem;">
              © 2026 DevCore - Engineering Digital Excellence<br>
              Medellín, Colombia | Remote Worldwide
            </p>
          </div>
        </div>
      `
    };

    // Email al equipo DevCore
    const adminMailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: `📧 Nuevo contacto - ${name} (${service})`,
      html: `
        <h2>Nuevo Contacto</h2>
        <p><strong>Nombre:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Teléfono:</strong> ${phone || 'No proporcionado'}</p>
        <p><strong>Empresa:</strong> ${company || 'No especificada'}</p>
        <p><strong>Servicio:</strong> ${service}</p>
        <p><strong>Mensaje:</strong></p>
        <p style="background: #f5f5f5; padding: 15px; border-radius: 5px;">${message.replace(/\n/g, '<br>')}</p>
        <p><strong>Fecha:</strong> ${new Date(timestamp).toLocaleString('es-CO')}</p>
      `
    };

    // Enviar emails
    await transporter.sendMail(clientMailOptions);
    await transporter.sendMail(adminMailOptions);

    // Log de mensaje
    console.log(`✅ Mensaje enviado - ${name} (${email})`);

    res.json({
      success: true,
      message: 'Mensaje enviado correctamente'
    });

  } catch (error) {
    console.error('Error al enviar email:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar la solicitud'
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor DevCore ejecutándose en puerto ${PORT}`);
});