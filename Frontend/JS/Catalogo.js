const API_HABITACIONES = '/api/habitaciones';
const API_RESERVAS = '/api/reservas';
const API_USUARIOS = '/api/usuarios';

let usuarioActual = null;

const menuNav = document.getElementById('menu-navegacion');
const listaHabitaciones = document.getElementById('lista-habitaciones');
const selectTipo = document.getElementById('filtro-tipo');
const selectEstado = document.getElementById('filtro-estado');
const btnFiltrar = document.getElementById('btn-filtrar');

const modalReserva = document.getElementById('modal-reserva');
const formReserva = document.getElementById('form-reserva');
const inputIdHabitacion = document.getElementById('reserva-id-habitacion');
const inputPrecio = document.getElementById('reserva-precio');
const inputEntrada = document.getElementById('fecha-entrada');
const inputSalida = document.getElementById('fecha-salida');
const totalEstimado = document.getElementById('total-estimado');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');

const mensajeError = document.getElementById('mensaje-error');
const mensajeExito = document.getElementById('mensaje-exito');

document.addEventListener('DOMContentLoaded', iniciarPagina);
btnFiltrar.addEventListener('click', cargarHabitaciones);
btnCerrarModal.addEventListener('click', () => modalReserva.classList.add('oculto'));
inputEntrada.addEventListener('change', calcularTotal);
inputSalida.addEventListener('change', calcularTotal);
formReserva.addEventListener('submit', confirmarReserva);

// Muestra avisos de error o confirmación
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

// Revisa si hay sesión activa para armar el menú superior
async function iniciarPagina() {
  try {
    const res = await fetch(`${API_USUARIOS}/sesion`);
    if (res.ok) {
      const data = await res.json();
      usuarioActual = data.usuario;
    }
  } catch (err) {
    usuarioActual = null;
  }

  dibujarMenu();
  cargarHabitaciones();
}

function dibujarMenu() {
  menuNav.replaceChildren();

  if (!usuarioActual) {
    const aLogin = document.createElement('a');
    aLogin.href = 'Login.html';
    aLogin.textContent = 'Iniciar Sesión';

    const aReg = document.createElement('a');
    aReg.href = 'Registro.html';
    aReg.textContent = 'Registrarse';

    menuNav.append(aLogin, aReg);
    return;
  }

  if (usuarioActual.rol === 'admin') {
    const aPanel = document.createElement('a');
    aPanel.href = 'PanelAdmin.html';
    aPanel.textContent = 'Panel Admin';
    menuNav.appendChild(aPanel);
  } else {
    const aRes = document.createElement('a');
    aRes.href = 'MisReservas.html';
    aRes.textContent = 'Mis Reservas';
    menuNav.appendChild(aRes);
  }

  const aSalir = document.createElement('a');
  aSalir.href = '#';
  aSalir.textContent = `Cerrar Sesión (${usuarioActual.nombre})`;
  aSalir.addEventListener('click', async (e) => {
    e.preventDefault();
    await fetch(`${API_USUARIOS}/logout`, { method: 'POST' });
    window.location.href = 'Login.html';
  });
  menuNav.appendChild(aSalir);
}

// Pide las habitaciones al servidor según los filtros
async function cargarHabitaciones() {
  const params = new URLSearchParams();
  if (selectTipo.value) params.append('tipo', selectTipo.value);
  if (selectEstado.value) params.append('estado', selectEstado.value);

  try {
    const res = await fetch(`${API_HABITACIONES}?${params.toString()}`);
    if (!res.ok) {
      mostrarAviso('No se pudieron cargar las habitaciones.');
      return;
    }
    const habitaciones = await res.json();
    renderizarHabitaciones(habitaciones);
  } catch (err) {
    mostrarAviso('No se pudo conectar con el servidor.');
  }
}

// Dibuja cada tarjeta de habitación en la pantalla
function renderizarHabitaciones(habitaciones) {
  listaHabitaciones.replaceChildren();

  if (habitaciones.length === 0) {
    const p = document.createElement('p');
    p.className = 'vacio';
    p.textContent = 'No hay habitaciones con esos filtros.';
    listaHabitaciones.appendChild(p);
    return;
  }

  habitaciones.forEach((hab) => {
    const card = document.createElement('div');
    card.className = 'tarjeta';

    const h3 = document.createElement('h3');
    h3.textContent = `Habitación ${hab.numero} - ${hab.tipo}`;

    const badge = document.createElement('span');
    badge.className = `etiqueta ${hab.estado === 'Disponible' ? 'etiqueta-disponible' : 'etiqueta-ocupada'}`;
    badge.textContent = hab.estado;

    const pDesc = document.createElement('p');
    pDesc.textContent = hab.descripcion;

    const pDatos = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = `Capacidad: ${hab.capacidad} personas | Precio: $${hab.precio}/noche`;
    pDatos.appendChild(strong);

    card.append(h3, badge, pDesc, pDatos);

    if (hab.estado === 'Disponible') {
      const btn = document.createElement('button');
      btn.textContent = 'Reservar';
      btn.addEventListener('click', () => abrirModal(hab));
      card.appendChild(btn);
    }

    listaHabitaciones.appendChild(card);
  });
}

function abrirModal(hab) {
  if (!usuarioActual) {
    window.location.href = 'Login.html';
    return;
  }
  if (usuarioActual.rol === 'admin') {
    mostrarAviso('Inicia sesión como cliente para hacer reservaciones.');
    return;
  }

  inputIdHabitacion.value = hab.id_habitacion;
  inputPrecio.value = hab.precio;
  document.getElementById('titulo-modal').textContent = `Reservar Habitación ${hab.numero}`;
  document.getElementById('info-precio').textContent = `Tarifa: $${hab.precio} por noche`;
  formReserva.reset();
  totalEstimado.textContent = 'Total estimado: $0.00';
  modalReserva.classList.remove('oculto');
}

function calcularTotal() {
  if (inputEntrada.value && inputSalida.value) {
    const inicio = new Date(inputEntrada.value);
    const fin = new Date(inputSalida.value);
    const dias = Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24));
    const total = dias > 0 ? dias * parseFloat(inputPrecio.value) : 0;
    totalEstimado.textContent = `Total estimado (${dias > 0 ? dias : 0} noches): $${total.toFixed(2)}`;
  }
}

async function confirmarReserva(e) {
  e.preventDefault();

  const payload = {
    id_habitacion: inputIdHabitacion.value,
    fecha_entrada: inputEntrada.value,
    fecha_salida: inputSalida.value
  };

  try {
    const res = await fetch(API_RESERVAS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!res.ok) {
      modalReserva.classList.add('oculto');
      mostrarAviso(data.mensaje || 'No se pudo completar la reserva.');
      return;
    }

    modalReserva.classList.add('oculto');
    mostrarAviso(data.mensaje, false);
  } catch (err) {
    mostrarAviso('No se pudo conectar con el servidor.');
  }
}
