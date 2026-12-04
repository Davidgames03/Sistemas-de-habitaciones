const API_URL = '/api/usuarios';

const form = document.getElementById('form-registro');
const inputNombre = document.getElementById('nombre');
const inputCorreo = document.getElementById('correo');
const inputPassword = document.getElementById('password');
const mensajeError = document.getElementById('mensaje-error');
const mensajeExito = document.getElementById('mensaje-exito');

form.addEventListener('submit', registrarUsuario);

// Muestra un aviso rojo y lo quita solo a los 3 segundos y medio
let temporizador = null;
function mostrarError(texto) {
  mensajeExito.classList.add('oculto');
  mensajeError.textContent = texto;
  mensajeError.classList.remove('oculto');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => mensajeError.classList.add('oculto'), 3500);
}

// Manda los datos del nuevo usuario al servidor
async function registrarUsuario(e) {
  e.preventDefault();

  const nombre = inputNombre.value.trim();
  const correo = inputCorreo.value.trim();
  const password = inputPassword.value;

  if (!nombre || !correo || !password) {
    mostrarError('Por favor, completa todos los campos.');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, correo, password })
    });

    const data = await res.json();

    if (!res.ok) {
      mostrarError(data.mensaje || 'Error al registrar usuario.');
      return;
    }

    // Muestra mensaje de éxito y manda al login después de 1.5 segundos
    form.reset();
    mensajeError.classList.add('oculto');
    mensajeExito.textContent = 'Registro exitoso. Redirigiendo al inicio de sesión...';
    mensajeExito.classList.remove('oculto');

    setTimeout(() => {
      window.location.href = 'Login.html';
    }, 1500);
  } catch (err) {
    mostrarError('No se pudo conectar con el servidor.');
  }
}
