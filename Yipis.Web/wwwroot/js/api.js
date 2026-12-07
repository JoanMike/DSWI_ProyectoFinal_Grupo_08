window.Api = (function () {
    const base = (document.body.dataset.apiBase || 'http://localhost:5080').replace(/\/$/, '');

    function token() {
        return localStorage.getItem('yipis_token');
    }

    async function request(method, url, data, opciones) {
        const configuracion = opciones || {};
        const headers = { 'Content-Type': 'application/json' };
        const actual = token();
        if (actual) {
            headers.Authorization = 'Bearer ' + actual;
        }

        const respuesta = await fetch(base + url, {
            method,
            headers,
            body: data === undefined ? undefined : JSON.stringify(data)
        });

        let cuerpo = null;
        const texto = await respuesta.text();
        if (texto) {
            try {
                cuerpo = JSON.parse(texto);
            } catch {
                cuerpo = texto;
            }
        }

        if (respuesta.status === 401 && configuracion.redirigir !== false) {
            Auth.limpiar();
            window.location.href = '/Cuenta/Login';
            throw new Error('La sesión expiró.');
        }

        if (!respuesta.ok) {
            const mensaje = cuerpo && cuerpo.mensaje ? cuerpo.mensaje : 'No se pudo completar la operación.';
            throw new Error(mensaje);
        }

        return cuerpo;
    }

    return {
        get: (url, opciones) => request('GET', url, undefined, opciones),
        post: (url, data, opciones) => request('POST', url, data, opciones),
        put: (url, data, opciones) => request('PUT', url, data, opciones),
        del: (url, opciones) => request('DELETE', url, undefined, opciones)
    };
})();
