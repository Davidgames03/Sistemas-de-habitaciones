const ReservaModel = require('../Models/ReservaModel');
const HabitacionModel = require('../Models/HabitacionModel');

// Crea una reservación nueva para el cliente que inició sesión
exports.crear = (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión para reservar.' });
  }

  const id_usuario = req.session.usuario.id_usuario;
  const { id_habitacion, fecha_entrada, fecha_salida } = req.body || {};

  if (!id_habitacion || !fecha_entrada || !fecha_salida) {
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios.' });
  }

  const inicio = new Date(fecha_entrada + 'T00:00:00');
  const fin = new Date(fecha_salida + 'T00:00:00');
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (inicio < hoy) {
    return res.status(400).json({ mensaje: 'La fecha de entrada no puede ser anterior a hoy.' });
  }
  if (fin <= inicio) {
    return res.status(400).json({ mensaje: 'La fecha de salida debe ser mayor a la de entrada.' });
  }

  // Revisa que la habitación exista y esté Disponible
  HabitacionModel.buscarPorId(id_habitacion, (errHab, habitaciones) => {
    if (errHab) return res.status(500).json({ mensaje: 'Error al buscar la habitación.' });
    if (habitaciones.length === 0 || habitaciones[0].estado !== 'Disponible') {
      return res.status(400).json({ mensaje: 'La habitación no está disponible.' });
    }

    const habitacion = habitaciones[0];

    // Revisa que no se empalmen las fechas con otra reserva activa
    ReservaModel.verificarEmpalme(id_habitacion, fecha_entrada, fecha_salida, (errCruce, resCruce) => {
      if (errCruce) return res.status(500).json({ mensaje: 'Error al revisar disponibilidad.' });
      if (resCruce[0].cruces > 0) {
        return res.status(400).json({ mensaje: 'La habitación ya está ocupada en esas fechas.' });
      }

      // Calcula los días y el total a pagar
      const dias = Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24));
      const total = dias * parseFloat(habitacion.precio);

      ReservaModel.crear({ id_usuario, id_habitacion, fecha_entrada, fecha_salida, total }, (errCrear, resultado) => {
        if (errCrear) return res.status(500).json({ mensaje: 'Error al guardar la reservación.' });
        res.status(201).json({
          mensaje: `Reservación confirmada por ${dias} noche(s). Total: $${total.toFixed(2)}`,
          id: resultado.insertId
        });
      });
    });
  });
};

// Manda las reservaciones del cliente que tiene la sesión abierta
exports.obtenerMias = (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ mensaje: 'No hay sesión activa.' });
  }

  ReservaModel.obtenerPorUsuario(req.session.usuario.id_usuario, (err, resultados) => {
    if (err) return res.status(500).json({ mensaje: 'Error al obtener tus reservaciones.' });
    res.json(resultados);
  });
};

// Manda todas las reservaciones (solo administrador)
exports.obtenerTodas = (req, res) => {
  if (!req.session.usuario || req.session.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'No tienes permiso para ver todas las reservas.' });
  }

  ReservaModel.obtenerTodas((err, resultados) => {
    if (err) return res.status(500).json({ mensaje: 'Error al obtener las reservaciones.' });
    res.json(resultados);
  });
};

// Cancela una reservación (el cliente solo puede con al menos 24 horas de anticipación)
exports.cancelar = (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ mensaje: 'No hay sesión activa.' });
  }

  const { id } = req.params;
  const usuario = req.session.usuario;

  ReservaModel.buscarPorId(id, (errBuscar, resultados) => {
    if (errBuscar) return res.status(500).json({ mensaje: 'Error al buscar la reservación.' });
    if (resultados.length === 0) {
      return res.status(404).json({ mensaje: 'La reservación no existe.' });
    }

    const reserva = resultados[0];

    if (reserva.estado === 'Cancelada') {
      return res.status(400).json({ mensaje: 'Esta reservación ya estaba cancelada.' });
    }

    // Si es cliente, revisa que sea su propia reserva y que falten 24 horas o más
    if (usuario.rol !== 'admin') {
      if (reserva.id_usuario !== usuario.id_usuario) {
        return res.status(403).json({ mensaje: 'No puedes cancelar una reserva de otro usuario.' });
      }

      const fechaEntrada = new Date(reserva.fecha_entrada);
      fechaEntrada.setHours(0, 0, 0, 0);
      const ahora = new Date();
      const horasRestantes = (fechaEntrada - ahora) / (1000 * 60 * 60);

      if (horasRestantes < 24) {
        return res.status(400).json({
          mensaje: 'Solo puedes cancelar con al menos 24 horas de anticipación. Contacta al administrador.'
        });
      }
    }

    ReservaModel.cancelar(id, (errCan) => {
      if (errCan) return res.status(500).json({ mensaje: 'Error al cancelar la reservación.' });
      res.json({ mensaje: 'Reservación cancelada con éxito.' });
    });
  });
};
