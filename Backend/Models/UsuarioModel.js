const db = require('../Configuration/database');

// El modelo es el único que habla con la base de datos
const UsuarioModel = {
  // Busca un usuario por su correo (sirve para el login y para no repetir correos)
  buscarPorCorreo: (correo, callback) => {
    const sql = 'SELECT * FROM usuarios WHERE correo = ?';
    db.query(sql, [correo], callback);
  },

  // Guarda un usuario nuevo en la tabla con rol cliente por defecto
  crear: (datos, callback) => {
    const { nombre, correo, password_hash } = datos;
    const sql = 'INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?, ?, ?, "cliente")';
    db.query(sql, [nombre, correo, password_hash], callback);
  }
};

module.exports = UsuarioModel;
