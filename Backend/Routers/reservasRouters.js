const express = require('express');
const router = express.Router();
const reservasController = require('../Controllers/ReservasController');

// Cada dirección se conecta con la función que le toca
router.post('/', reservasController.crear);                   // hacer una reservación
router.get('/mias', reservasController.obtenerMias);          // ver las reservas del cliente
router.get('/todas', reservasController.obtenerTodas);        // ver todas las reservas (admin)
router.put('/cancelar/:id', reservasController.cancelar);     // cancelar una reservación

module.exports = router;
