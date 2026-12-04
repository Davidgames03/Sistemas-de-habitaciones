// Este archivo es el que enciende el servidor
const express = require('express');
const session = require('express-session');
const crypto = require('node:crypto');
const path = require('path');
require('dotenv').config();

const usuariosRouters = require('./Routers/usuariosRouters');
const habitacionesRouters = require('./Routers/habitacionesRouters');
const reservasRouters = require('./Routers/reservasRouters');

const app = express();

// Para poder leer los datos que manda el navegador en formato JSON
app.use(express.json());

// Configuración de las sesiones para saber quién inició sesión y qué rol tiene
app.use(session({
  name: 'session.sid',
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 30 // Dura 30 minutos
  }
}));

// Muestra los archivos de la carpeta Frontend (html, css y js)
app.use(express.static(path.join(__dirname, '../Frontend')));

// Rutas de la API
app.use('/api/usuarios', usuariosRouters);
app.use('/api/habitaciones', habitacionesRouters);
app.use('/api/reservas', reservasRouters);

// Al entrar a la raíz abre el catálogo principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../Frontend/Catalogo.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
