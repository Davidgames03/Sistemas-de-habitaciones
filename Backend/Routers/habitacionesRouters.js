const express = require('express');
const router = express.Router();
const habitacionesController = require('../Controllers/HabitacionesController');

// Cada dirección se conecta con la función que le toca
router.get('/', habitacionesController.obtenerTodas);       // ver catálogo de habitaciones
router.post('/', habitacionesController.crear);             // agregar una habitación
router.put('/:id', habitacionesController.actualizar);      // editar una habitación
router.delete('/:id', habitacionesController.eliminar);     // borrar una habitación

module.exports = router;
