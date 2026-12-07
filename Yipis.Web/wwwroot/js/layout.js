document.addEventListener('DOMContentLoaded', () => {
    if (Auth.token()) {
        Auth.aplicarMenu();
    }

    const boton = document.getElementById('btnSalir');
    if (boton) {
        boton.addEventListener('click', () => Auth.salir());
    }
});
