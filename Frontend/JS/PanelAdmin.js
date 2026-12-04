const API_HABITACIONES = '/api/habitaciones';
const API_RESERVAS = '/api/reservas';
const API_USUARIOS = '/api/usuarios';

const form = document.getElementById('form-habitacion');
const inputId = document.getElementById('habitacion-id');
const inputNumero = document.getElementById('numero');
const selectTipo = document.getElementById('tipo');
const inputCapacidad = document.getElementById('capacidad');
const inputPrecio = document.getElementById('precio');
const selectEstado = document.getElementById('estado');
const inputDescripcion = document.getElementById('descripcion');

const tituloForm = document.getElementById('titulo-form');
const btnGuardar = document.getElementById('btn-guardar');
const btnCancelar = document.getElementById('btn-cancelar');
const btnLogout = document.getElementById('btn-logout');

const tablaHabitaciones = document.getElementById('tabla-habitaciones');
const tablaReservas = document.getElementById('tabla-reservas');
const mensajeError = document.getElementById('mensaje-error');
const mensajeExito = document.getElementById('mensaje-exito');

document.addEventListener('DOMContentLoaded', verificarAdmin);
form.addEventListener('submit', guardarHabitacion);
btnCancelar.addEventListener('click', resetearFormulario);
btnLogout.addEventListener('click', cerrarSesion);

let temporizador = null;
function mostrarAviso(texto, esError = true) {
  mensajeError.classList.add('oculto');
  mensajeExito.classList.add('oculto');
  const caja = esError ? mensajeError : mensajeExito;
  caja.textContent = texto;
  caja.classList.remove('oculto');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => caja.classList.add('oculto'), 3500);
}

// Revisa que quien entró sí sea administrador
async function verificarAdmin() {
  try {
    const res = await fetch(`${API_USUARIOS}/sesion`);
    if (!res.ok) {
      window.location.href = 'Login.html';
      return;
    }
    const data = await res.json();
    if (data.usuario.rol !== 'admin') {
      window.location.href = 'Catalogo.html';
      return;
    }

    cargarHabitaciones();
    cargarTodasReservas();
  } catch (err) {
    window.location.href = 'Login.html';
  }
}

async function cerrarSesion(e) {
  e.preventDefault();
  await fetch(`${API_USUARIOS}/logout`, { method: 'POST' });
  window.location.href = 'Login.html';
}

// Carga la lista de habitaciones en la tabla
async function cargarHabitaciones() {
  try {
    const res = await fetch(API_HABITACIONES);
    if (!res.ok) return;
    const habitaciones = await res.json();
    renderizarHabitaciones(habitaciones);
  } catch (err) {
    mostrarAviso('Error al cargar habitaciones.');
  }
}

function renderizarHabitaciones(habitaciones) {
  tablaHabitaciones.replaceChildren();

  if (habitaciones.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.className = 'vacio';
    td.textContent = 'No hay habitaciones registradas.';
    tr.appendChild(td);
    tablaHabitaciones.appendChild(tr);
    return;
  }

  habitaciones.forEach((h) => {
    const tr = document.createElement('tr');

    const tdNum = document.createElement('td');
    tdNum.textContent = h.numero;

    const tdTipo = document.createElement('td');
    tdTipo.textContent = h.tipo;

    const tdCap = document.createElement('td');
    tdCap.textContent = `${h.capacidad} personas`;

    const tdPre = document.createElement('td');
    tdPre.textContent = `$${h.precio}`;

    const tdEst = document.createElement('td');
    tdEst.textContent = h.estado;

    const tdAcc = document.createElement('td');
    const btnEditar = document.createElement('button');
    btnEditar.textContent = 'Editar';
    btnEditar.addEventListener('click', () => cargarEnFormulario(h));

    const btnBorrar = document.createElement('button');
    btnBorrar.className = 'btn-eliminar';
    btnBorrar.textContent = 'Eliminar';
    btnBorrar.addEventListener('click', () => eliminarHabitacion(h.id_habitacion));

    tdAcc.append(btnEditar, btnBorrar);
    tr.append(tdNum, tdTipo, tdCap, tdPre, tdEst, tdAcc);
    tablaHabitaciones.appendChild(tr);
  });
}

function cargarEnFormulario(h) {
  inputId.value = h.id_habitacion;
  inputNumero.value = h.numero;
  selectTipo.value = h.tipo;
  inputCapacidad.value = h.capacidad;
  inputPrecio.value = h.precio;
  selectEstado.value = h.estado;
  inputDescripcion.value = h.descripcion;

  tituloForm.textContent = `Editando Habitación #${h.numero}`;
  btnGuardar.textContent = 'Guardar Cambios';
  btnCancelar.classList.remove('oculto');
}

function resetearFormulario() {
  form.reset();
  inputId.value = '';
  tituloForm.textContent = 'Agregar Nueva Habitación';
  btnGuardar.textContent = 'Guardar Habitación';
  btnCancelar.classList.add('oculto');
}

// Crea o edita una habitación
async function guardarHabitacion(e) {
  e.preventDefault();

  const id = inputId.value;
  const datos = {
    numero: inputNumero.value.trim(),
    tipo: selectTipo.value,
    capacidad: inputCapacidad.value,
    precio: inputPrecio.value,
    estado: selectEstado.value,
    descripcion: inputDescripcion.value.trim()
  };

  const url = id ? `${API_HABITACIONES}/${id}` : API_HABITACIONES;
  const metodo = id ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });

    const data = await res.json();

    if (!res.ok) {
      mostrarAviso(data.mensaje || 'Error al guardar habitación.');
      return;
    }

    mostrarAviso(data.mensaje, false);
    resetearFormulario();
    cargarHabitaciones();
  } catch (err) {
    mostrarAviso('No se pudo conectar con el servidor.');
  }
}

async function eliminarHabitacion(id) {
  try {
    const res = await fetch(`${API_HABITACIONES}/${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (!res.ok) {
      mostrarAviso(data.mensaje || 'No se pudo eliminar.');
      return;
    }

    mostrarAviso(data.mensaje, false);
    cargarHabitaciones();
  } catch (err) {
    mostrarAviso('No se pudo conectar con el servidor.');
  }
}

// Carga todas las reservaciones de los clientes
async function cargarTodasReservas() {
  try {
    const res = await fetch(`${API_RESERVAS}/todas`);
    if (!res.ok) return;
    const reservas = await res.json();
    renderizarReservas(reservas);
  } catch (err) {
    mostrarAviso('Error al cargar reservaciones.');
  }
}

function renderizarReservas(reservas) {
  tablaReservas.replaceChildren();

  if (reservas.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'vacio';
    td.textContent = 'No hay reservaciones registradas.';
    tr.appendChild(td);
    tablaReservas.appendChild(tr);
    return;
  }

  reservas.forEach((r) => {
    const tr = document.createElement('tr');

    const tdCli = document.createElement('td');
    tdCli.textContent = `${r.cliente} (${r.correo})`;

    const tdHab = document.createElement('td');
    tdHab.textContent = `#${r.numero} - ${r.tipo}`;

    const tdEnt = document.createElement('td');
    tdEnt.textContent = r.fecha_entrada.split('T')[0];

    const tdSal = document.createElement('td');
    tdSal.textContent = r.fecha_salida.split('T')[0];

    const tdTot = document.createElement('td');
    tdTot.textContent = `$${r.total}`;

    const tdEst = document.createElement('td');
    tdEst.textContent = r.estado;

    const tdAcc = document.createElement('td');
    if (r.estado === 'Activa') {
      const btn = document.createElement('button');
      btn.className = 'btn-eliminar';
      btn.textContent = 'Cancelar';
      btn.addEventListener('click', () => cancelarReservaAdmin(r.id_reserva));
      tdAcc.appendChild(btn);
    } else {
      tdAcc.textContent = '-';
    }

    tr.append(tdCli, tdHab, tdEnt, tdSal, tdTot, tdEst, tdAcc);
    tablaReservas.appendChild(tr);
  });
}

async function cancelarReservaAdmin(id) {
  try {
    const res = await fetch(`${API_RESERVAS}/cancelar/${id}`, { method: 'PUT' });
    const data = await res.json();

    if (!res.ok) {
      mostrarAviso(data.mensaje || 'No se pudo cancelar.');
      return;
    }

    mostrarAviso(data.mensaje, false);
    cargarTodasReservas();
  } catch (err) {
    mostrarAviso('No se pudo conectar con el servidor.');
  }
}
