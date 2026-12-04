const express = require('express');
const router = express.Router();
const usuariosController = require('../Controllers/UsuariosController');

// Cada dirección se conecta con la función que le toca
router.post('/registro', usuariosController.registrar);     // registrar un usuario nuevo
router.post('/login', usuariosController.login);            // iniciar sesión
router.get('/sesion', usuariosController.obtenerSesion);    // revisar quién tiene sesión activa
router.post('/logout', usuariosController.logout);          // cerrar sesión

module.exports = router;
