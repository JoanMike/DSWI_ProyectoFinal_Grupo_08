window.Auth = (function () {
    const claveToken = 'yipis_token';
    const claveUsuario = 'yipis_usuario';

    function guardar(respuesta) {
        if (!respuesta || !respuesta.token || !respuesta.usuario) {
            return;
        }
        localStorage.setItem(claveToken, respuesta.token);
        localStorage.setItem(claveUsuario, JSON.stringify(respuesta.usuario));
    }

    function token() {
        return localStorage.getItem(claveToken);
    }

    function usuario() {
        try {
            return JSON.parse(localStorage.getItem(claveUsuario));
        } catch {
            return null;
        }
    }

    function limpiar() {
        localStorage.removeItem(claveToken);
        localStorage.removeItem(claveUsuario);
        localStorage.removeItem('yipis_carrito_v1');
    }

    function salir() {
        limpiar();
        window.location.href = '/Cuenta/Login';
    }

    function requerir(perfiles) {
        const actual = usuario();
        if (!token() || !actual) {
            window.location.href = '/Cuenta/Login';
            return null;
        }
        if (perfiles && perfiles.length > 0 && !perfiles.includes(actual.perfil)) {
            window.location.href = '/Home/Denegado';
            return null;
        }
        return actual;
    }

    function aplicarMenu() {
        const actual = usuario();
        document.querySelectorAll('[data-perfil]').forEach((elemento) => {
            const permitidos = elemento.getAttribute('data-perfil').split(',').map((perfil) => perfil.trim());
            const permitido = Boolean(actual && permitidos.includes(actual.perfil));
            elemento.classList.toggle('d-none', !permitido);
        });
        document.querySelectorAll('[data-nombre]').forEach((elemento) => {
            elemento.textContent = actual ? actual.nombre : '';
        });
        document.querySelectorAll('[data-perfil-texto]').forEach((elemento) => {
            elemento.textContent = actual ? actual.perfil : '';
        });
    }

    return {
        guardar,
        token,
        usuario,
        limpiar,
        salir,
        requerir,
        aplicarMenu
    };
})();
