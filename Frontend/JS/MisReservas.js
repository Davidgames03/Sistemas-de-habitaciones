const API_RESERVAS = '/api/reservas';
const API_USUARIOS = '/api/usuarios';

const tablaReservas = document.getElementById('tabla-mis-reservas');
const menuNav = document.getElementById('menu-navegacion');
const mensajeError = document.getElementById('mensaje-error');
const mensajeExito = document.getElementById('mensaje-exito');

document.addEventListener('DOMContentLoaded', iniciarPagina);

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

async function iniciarPagina() {
  try {
    const res = await fetch(`${API_USUARIOS}/sesion`);
    if (!res.ok) {
      window.location.href = 'Login.html';
      return;
    }

    const data = await res.json();
    const aCat = document.createElement('a');
    aCat.href = 'Catalogo.html';
    aCat.textContent = 'Catálogo';

    const aSalir = document.createElement('a');
    aSalir.href = '#';
    aSalir.textContent = `Cerrar Sesión (${data.usuario.nombre})`;
    aSalir.addEventListener('click', async (e) => {
      e.preventDefault();
      await fetch(`${API_USUARIOS}/logout`, { method: 'POST' });
      window.location.href = 'Login.html';
    });

    menuNav.append(aCat, aSalir);
    cargarMisReservas();
  } catch (err) {
    window.location.href = 'Login.html';
  }
}

async function cargarMisReservas() {
  try {
    const res = await fetch(`${API_RESERVAS}/mias`);
    if (!res.ok) return;

    const reservas = await res.json();
    renderizarTabla(reservas);
  } catch (err) {
    mostrarAviso('No se pudieron cargar tus reservaciones.');
  }
}

function renderizarTabla(reservas) {
  tablaReservas.replaceChildren();

  if (reservas.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'vacio';
    td.textContent = 'Aún no tienes reservaciones registradas.';
    tr.appendChild(td);
    tablaReservas.appendChild(tr);
    return;
  }

  reservas.forEach((r) => {
    const tr = document.createElement('tr');
    const entrada = r.fecha_entrada.split('T')[0];
    const salida = r.fecha_salida.split('T')[0];

    const tdHab = document.createElement('td');
    tdHab.textContent = `#${r.numero}`;

    const tdTipo = document.createElement('td');
    tdTipo.textContent = r.tipo;

    const tdEnt = document.createElement('td');
    tdEnt.textContent = entrada;

    const tdSal = document.createElement('td');
    tdSal.textContent = salida;

    const tdTot = document.createElement('td');
    tdTot.textContent = `$${r.total}`;

    const tdEst = document.createElement('td');
    tdEst.textContent = r.estado;

    const tdAcc = document.createElement('td');
    if (r.estado === 'Activa') {
      const horasRestantes = (new Date(entrada + 'T00:00:00') - new Date()) / (1000 * 60 * 60);
      if (horasRestantes >= 24) {
        const btn = document.createElement('button');
        btn.className = 'btn-eliminar';
        btn.textContent = 'Cancelar';
        btn.addEventListener('click', () => cancelarReserva(r.id_reserva));
        tdAcc.appendChild(btn);
      } else {
        tdAcc.textContent = 'Menos de 24h (No cancelable)';
      }
    } else {
      tdAcc.textContent = '-';
    }

    tr.append(tdHab, tdTipo, tdEnt, tdSal, tdTot, tdEst, tdAcc);
    tablaReservas.appendChild(tr);
  });
}

async function cancelarReserva(id) {
  try {
    const res = await fetch(`${API_RESERVAS}/cancelar/${id}`, { method: 'PUT' });
    const data = await res.json();

    if (!res.ok) {
      mostrarAviso(data.mensaje || 'No se pudo cancelar.');
      return;
    }

    mostrarAviso(data.mensaje, false);
    cargarMisReservas();
  } catch (err) {
    mostrarAviso('No se pudo conectar con el servidor.');
  }
}
