window.UI = (function () {
    function toast(mensaje, tipo) {
        let contenedor = document.getElementById('contenedorToast');
        if (!contenedor) {
            contenedor = document.createElement('div');
            contenedor.id = 'contenedorToast';
            contenedor.className = 'toast-container position-fixed top-0 end-0 p-3';
            document.body.appendChild(contenedor);
        }

        const color = tipo === 'danger' ? 'text-bg-danger' : (tipo === 'success' ? 'text-bg-success' : 'text-bg-primary');
        const elemento = document.createElement('div');
        elemento.className = 'toast align-items-center border-0 ' + color;
        elemento.setAttribute('role', 'alert');
        elemento.innerHTML = '<div class="d-flex"><div class="toast-body"></div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button></div>';
        elemento.querySelector('.toast-body').textContent = mensaje;
        contenedor.appendChild(elemento);

        const instancia = new bootstrap.Toast(elemento, { delay: 3500 });
        instancia.show();
        elemento.addEventListener('hidden.bs.toast', () => elemento.remove());
    }

    function moneda(valor) {
        return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(valor || 0);
    }

    function confirmar(mensaje) {
        return window.confirm(mensaje);
    }

    return {
        toast,
        moneda,
        confirmar
    };
})();
