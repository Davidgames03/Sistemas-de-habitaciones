const HabitacionModel = require('../Models/HabitacionModel');

const TIPOS_VALIDOS = ['Sencilla', 'Doble', 'Suite'];
const ESTADOS_VALIDOS = ['Disponible', 'Mantenimiento'];

// Quita los espacios de los lados
function limpiar(texto) {
  return typeof texto === 'string' ? texto.trim() : '';
}

// Revisa que los datos de la habitación vengan completos y válidos
function revisarDatos(numero, tipo, descripcion, capacidad, precio, estado) {
  if (!numero || !tipo || !descripcion || !capacidad || !precio) {
    return 'Todos los campos son obligatorios.';
  }
  if (numero.length > 20) {
    return 'El número de habitación no puede pasar de 20 caracteres.';
  }
  if (!TIPOS_VALIDOS.includes(tipo)) {
    return 'Tipo de habitación no válido.';
  }
  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    return 'Estado no válido.';
  }
  if (Number(capacidad) <= 0 || Number(precio) <= 0) {
    return 'La capacidad y el precio deben ser mayores a cero.';
  }
  return '';
}

// Manda todas las habitaciones (puede recibir filtros de tipo y estado)
exports.obtenerTodas = (req, res) => {
  const tipo = limpiar(req.query.tipo);
  const estado = limpiar(req.query.estado);

  HabitacionModel.obtenerTodas(tipo, estado, (err, resultados) => {
    if (err) return res.status(500).json({ mensaje: 'Error al obtener las habitaciones.' });
    res.json(resultados);
  });
};

// Registra una habitación nueva (solo administrador)
exports.crear = (req, res) => {
  if (!req.session.usuario || req.session.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción.' });
  }

  const datos = req.body || {};
  const numero = limpiar(datos.numero);
  const tipo = limpiar(datos.tipo);
  const descripcion = limpiar(datos.descripcion);
  const capacidad = datos.capacidad;
  const precio = datos.precio;
  const estado = limpiar(datos.estado) || 'Disponible';

  const error = revisarDatos(numero, tipo, descripcion, capacidad, precio, estado);
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  // Revisa que no se repita el número de habitación
  HabitacionModel.buscarPorNumero(numero, (errBuscar, resultados) => {
    if (errBuscar) return res.status(500).json({ mensaje: 'Error al verificar el número.' });
    if (resultados.length > 0) {
      return res.status(400).json({ mensaje: 'Ya existe una habitación con ese número.' });
    }

    HabitacionModel.crear({ numero, tipo, descripcion, capacidad, precio, estado }, (errCrear, resultado) => {
      if (errCrear) return res.status(500).json({ mensaje: 'Error al registrar la habitación.' });
      res.status(201).json({ mensaje: 'Habitación registrada con éxito.', id: resultado.insertId });
    });
  });
};

// Edita los datos de una habitación que ya existe (solo administrador)
exports.actualizar = (req, res) => {
  if (!req.session.usuario || req.session.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción.' });
  }

  const { id } = req.params;
  const datos = req.body || {};
  const numero = limpiar(datos.numero);
  const tipo = limpiar(datos.tipo);
  const descripcion = limpiar(datos.descripcion);
  const capacidad = datos.capacidad;
  const precio = datos.precio;
  const estado = limpiar(datos.estado);

  const error = revisarDatos(numero, tipo, descripcion, capacidad, precio, estado);
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  HabitacionModel.buscarPorNumero(numero, (errBuscar, resultados) => {
    if (errBuscar) return res.status(500).json({ mensaje: 'Error al verificar el número.' });
    if (resultados.length > 0 && resultados[0].id_habitacion !== Number(id)) {
      return res.status(400).json({ mensaje: 'Ese número ya lo tiene otra habitación.' });
    }

    HabitacionModel.actualizar(id, { numero, tipo, descripcion, capacidad, precio, estado }, (errUpd, resultado) => {
      if (errUpd) return res.status(500).json({ mensaje: 'Error al actualizar la habitación.' });
      if (resultado.affectedRows === 0) {
        return res.status(404).json({ mensaje: 'La habitación no existe.' });
      }
      res.json({ mensaje: 'Habitación actualizada con éxito.' });
    });
  });
};

// Elimina una habitación si no tiene reservaciones activas (solo administrador)
exports.eliminar = (req, res) => {
  if (!req.session.usuario || req.session.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción.' });
  }

  const { id } = req.params;

  HabitacionModel.contarReservasActivas(id, (errCheck, resultados) => {
    if (errCheck) return res.status(500).json({ mensaje: 'Error al revisar las reservas.' });
    if (resultados[0].total > 0) {
      return res.status(400).json({ mensaje: 'No se puede eliminar porque tiene reservaciones activas.' });
    }

    HabitacionModel.eliminar(id, (errDel, resultado) => {
      if (errDel) return res.status(500).json({ mensaje: 'Error al eliminar la habitación.' });
      if (resultado.affectedRows === 0) {
        return res.status(404).json({ mensaje: 'La habitación no existe.' });
      }
      res.json({ mensaje: 'Habitación eliminada con éxito.' });
    });
  });
};
