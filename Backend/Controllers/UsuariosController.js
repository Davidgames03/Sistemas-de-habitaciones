const crypto = require('node:crypto');
const UsuarioModel = require('../Models/UsuarioModel');

// Quita los espacios de los lados (si no es texto, lo deja vacío)
function limpiar(texto) {
  return typeof texto === 'string' ? texto.trim() : '';
}

// Encripta la contraseña con SHA-256 en formato hexadecimal para no guardarla en texto plano
function encriptarPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Registra un usuario nuevo
exports.registrar = (req, res) => {
  const datos = req.body || {};
  const nombre = limpiar(datos.nombre);
  const correo = limpiar(datos.correo).toLowerCase();
  const password = typeof datos.password === 'string' ? datos.password : '';

  if (!nombre || !correo || !password) {
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios.' });
  }
  if (nombre.length > 100) {
    return res.status(400).json({ mensaje: 'El nombre no puede tener más de 100 caracteres.' });
  }
  if (correo.length > 120 || !correo.includes('@')) {
    return res.status(400).json({ mensaje: 'Ingresa un correo electrónico válido.' });
  }
  if (password.length < 4) {
    return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 4 caracteres.' });
  }

  // Primero revisa si el correo ya existe
  UsuarioModel.buscarPorCorreo(correo, (err, resultados) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al verificar el correo.' });
    }
    if (resultados.length > 0) {
      return res.status(400).json({ mensaje: 'Ese correo ya está registrado.' });
    }

    const passwordEncriptada = encriptarPassword(password);

    UsuarioModel.crear({ nombre, correo, password_hash: passwordEncriptada }, (errCrear, resultado) => {
      if (errCrear) {
        return res.status(500).json({ mensaje: 'Error al registrar el usuario.' });
      }
      res.status(201).json({
        mensaje: 'Usuario registrado con éxito.',
        id: resultado.insertId
      });
    });
  });
};

// Inicia sesión y guarda los datos del usuario en la sesión del servidor
exports.login = (req, res) => {
  const datos = req.body || {};
  const correo = limpiar(datos.correo).toLowerCase();
  const password = typeof datos.password === 'string' ? datos.password : '';

  if (!correo || !password) {
    return res.status(400).json({ mensaje: 'Todos los campos son obligatorios.' });
  }

  UsuarioModel.buscarPorCorreo(correo, (err, resultados) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al iniciar sesión.' });
    }
    if (resultados.length === 0) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas.' });
    }

    const usuario = resultados[0];
    const passwordEncriptada = encriptarPassword(password);

    if (passwordEncriptada !== usuario.password_hash) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas.' });
    }

    // Guarda el usuario en la sesión (sin la contraseña)
    req.session.usuario = {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol
    };

    res.json({
      mensaje: 'Inicio de sesión exitoso.',
      usuario: req.session.usuario
    });
  });
};

// Devuelve los datos de la sesión activa (si alguien entró)
exports.obtenerSesion = (req, res) => {
  if (!req.session.usuario) {
    return res.status(401).json({ mensaje: 'No hay sesión activa.' });
  }
  res.json({ usuario: req.session.usuario });
};

// Cierra la sesión destruyendo la cookie
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error al cerrar sesión.' });
    }
    res.clearCookie('session.sid');
    res.json({ mensaje: 'Sesión cerrada correctamente.' });
  });
};
