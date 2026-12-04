const db = require('../Configuration/database');

// El modelo es el único que habla con la tabla de habitaciones
const HabitacionModel = {
  // Trae todas las habitaciones con filtros opcionales de tipo y estado
  obtenerTodas: (tipo, estado, callback) => {
    let sql = 'SELECT * FROM habitaciones WHERE 1=1';
    const valores = [];

    if (tipo) {
      sql += ' AND tipo = ?';
      valores.push(tipo);
    }
    if (estado) {
      sql += ' AND estado = ?';
      valores.push(estado);
    }

    sql += ' ORDER BY numero ASC';
    db.query(sql, valores, callback);
  },

  // Busca una habitación por su id
  buscarPorId: (id, callback) => {
    const sql = 'SELECT * FROM habitaciones WHERE id_habitacion = ?';
    db.query(sql, [id], callback);
  },

  // Revisa si ya existe una habitación con el mismo número
  buscarPorNumero: (numero, callback) => {
    const sql = 'SELECT * FROM habitaciones WHERE numero = ?';
    db.query(sql, [numero], callback);
  },

  // Registra una habitación nueva
  crear: (datos, callback) => {
    const { numero, tipo, descripcion, capacidad, precio, estado } = datos;
    const sql = 'INSERT INTO habitaciones (numero, tipo, descripcion, capacidad, precio, estado) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [numero, tipo, descripcion, capacidad, precio, estado], callback);
  },

  // Actualiza los datos de una habitación existente
  actualizar: (id, datos, callback) => {
    const { numero, tipo, descripcion, capacidad, precio, estado } = datos;
    const sql = 'UPDATE habitaciones SET numero = ?, tipo = ?, descripcion = ?, capacidad = ?, precio = ?, estado = ? WHERE id_habitacion = ?';
    db.query(sql, [numero, tipo, descripcion, capacidad, precio, estado, id], callback);
  },

  // Revisa si la habitación tiene reservaciones activas antes de borrarla
  contarReservasActivas: (id, callback) => {
    const sql = 'SELECT COUNT(*) AS total FROM reservas WHERE id_habitacion = ? AND estado = "Activa"';
    db.query(sql, [id], callback);
  },

  // Borra una habitación de la base de datos
  eliminar: (id, callback) => {
    const sql = 'DELETE FROM habitaciones WHERE id_habitacion = ?';
    db.query(sql, [id], callback);
  }
};

module.exports = HabitacionModel;
