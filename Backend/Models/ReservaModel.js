const db = require('../Configuration/database');

// El modelo es el único que habla con la tabla de reservas
const ReservaModel = {
  // Revisa si ya existe una reserva activa que se cruce con las fechas elegidas
  verificarEmpalme: (id_habitacion, fecha_entrada, fecha_salida, callback) => {
    const sql = `SELECT COUNT(*) AS cruces FROM reservas 
                 WHERE id_habitacion = ? 
                 AND estado = 'Activa' 
                 AND (fecha_entrada < ? AND fecha_salida > ?)`;
    db.query(sql, [id_habitacion, fecha_salida, fecha_entrada], callback);
  },

  // Guarda una reservación nueva como Activa
  crear: (datos, callback) => {
    const { id_usuario, id_habitacion, fecha_entrada, fecha_salida, total } = datos;
    const sql = 'INSERT INTO reservas (id_usuario, id_habitacion, fecha_entrada, fecha_salida, total, estado) VALUES (?, ?, ?, ?, ?, "Activa")';
    db.query(sql, [id_usuario, id_habitacion, fecha_entrada, fecha_salida, total], callback);
  },

  // Trae las reservas de un cliente juntando los datos de la habitación
  obtenerPorUsuario: (id_usuario, callback) => {
    const sql = `SELECT r.*, h.numero, h.tipo, h.precio 
                 FROM reservas r 
                 JOIN habitaciones h ON r.id_habitacion = h.id_habitacion 
                 WHERE r.id_usuario = ? 
                 ORDER BY r.fecha_creacion DESC`;
    db.query(sql, [id_usuario], callback);
  },

  // Trae todas las reservas del sistema para que las vea el administrador
  obtenerTodas: (callback) => {
    const sql = `SELECT r.*, u.nombre AS cliente, u.correo, h.numero, h.tipo 
                 FROM reservas r 
                 JOIN usuarios u ON r.id_usuario = u.id_usuario 
                 JOIN habitaciones h ON r.id_habitacion = h.id_habitacion 
                 ORDER BY r.fecha_creacion DESC`;
    db.query(sql, callback);
  },

  // Busca una reservación por su id
  buscarPorId: (id_reserva, callback) => {
    const sql = 'SELECT * FROM reservas WHERE id_reserva = ?';
    db.query(sql, [id_reserva], callback);
  },

  // Cambia el estado de la reserva a Cancelada
  cancelar: (id_reserva, callback) => {
    const sql = 'UPDATE reservas SET estado = "Cancelada" WHERE id_reserva = ?';
    db.query(sql, [id_reserva], callback);
  }
};

module.exports = ReservaModel;
