const API_URL = '/api/usuarios';

const form = document.getElementById('form-login');
const inputCorreo = document.getElementById('correo');
const inputPassword = document.getElementById('password');
const mensajeError = document.getElementById('mensaje-error');

// Si ya hay una sesión activa, manda a la vista según el rol
document.addEventListener('DOMContentLoaded', verificarSesion);
form.addEventListener('submit', iniciarSesion);

// Muestra un aviso rojo y lo quita solo a los 3 segundos y medio
let temporizador = null;
function mostrarError(texto) {
  mensajeError.textContent = texto;
  mensajeError.classList.remove('oculto');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => mensajeError.classList.add('oculto'), 3500);
}

// Revisa si el usuario ya había iniciado sesión antes
async function verificarSesion() {
  try {
    const res = await fetch(`${API_URL}/sesion`);
    if (res.ok) {
      const data = await res.json();
      window.location.href = data.usuario.rol === 'admin' ? 'PanelAdmin.html' : 'Catalogo.html';
    }
  } catch (err) {
    // Si no hay sesión activa se queda aquí
  }
}

// Manda correo y contraseña al servidor
async function iniciarSesion(e) {
  e.preventDefault();

  const correo = inputCorreo.value.trim();
  const password = inputPassword.value;

  if (!correo || !password) {
    mostrarError('Por favor, completa todos los campos.');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password })
    });

    const data = await res.json();

    if (!res.ok) {
      mostrarError(data.mensaje || 'Error al iniciar sesión.');
      return;
    }

    // Si todo salió bien, redirige según el rol del usuario
    if (data.usuario.rol === 'admin') {
      window.location.href = 'PanelAdmin.html';
    } else {
      window.location.href = 'Catalogo.html';
    }
  } catch (err) {
    mostrarError('No se pudo conectar con el servidor.');
  }
}
