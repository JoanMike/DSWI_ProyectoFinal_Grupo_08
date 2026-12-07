document.addEventListener('DOMContentLoaded', () => {
    if (Auth.token()) {
        window.location.href = '/Home/Index';
        return;
    }

    const form = document.getElementById('formLogin');
    const error = document.getElementById('mensajeError');
    const boton = document.getElementById('btnIngresar');
    const cargando = document.getElementById('cargando');

    function mostrarError(mensaje) {
        error.textContent = mensaje;
        error.classList.remove('d-none');
    }

    function ocupado(estado) {
        boton.disabled = estado;
        cargando.classList.toggle('d-none', !estado);
    }

    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        error.classList.add('d-none');

        const correo = document.getElementById('correo').value.trim();
        const clave = document.getElementById('clave').value;
        if (!correo || !clave) {
            mostrarError('Ingresa tu correo y tu clave.');
            return;
        }

        ocupado(true);
        try {
            const respuesta = await Api.post('/api/auth/login', { correo, clave }, { redirigir: false });
            Auth.guardar(respuesta);
            window.location.href = '/Home/Index';
        } catch (e) {
            mostrarError(e.message);
        } finally {
            ocupado(false);
        }
    });
});
