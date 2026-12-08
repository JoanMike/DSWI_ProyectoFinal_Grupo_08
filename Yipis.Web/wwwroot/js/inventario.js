window.Inventario = (function () {
    const tamanoPagina = 50;

    function celda(texto, clase) {
        const td = document.createElement('td');
        td.textContent = texto;
        if (clase) {
            td.className = clase;
        }
        return td;
    }

    function mostrarError(mensaje) {
        const caja = document.getElementById('errorIngreso');
        caja.textContent = mensaje;
        caja.classList.toggle('d-none', !mensaje);
    }

    async function obtenerTodosLosProductos() {
        const productos = [];
        let pagina = 1;
        let totalPaginas = 1;
        while (pagina <= totalPaginas) {
            const resultado = await Api.get('/api/productos?pagina=' + pagina + '&tamano=' + tamanoPagina);
            productos.push(...resultado.items);
            totalPaginas = resultado.totalPaginas;
            pagina++;
        }
        return productos;
    }

    async function cargarProductos() {
        const select = document.getElementById('ingresoProducto');
        const seleccionado = select.value;
        try {
            const productos = await obtenerTodosLosProductos();
            select.replaceChildren();
            const inicial = document.createElement('option');
            inicial.value = '';
            inicial.textContent = 'Selecciona un producto';
            select.appendChild(inicial);
            productos.forEach((producto) => {
                const opcion = document.createElement('option');
                opcion.value = producto.idProducto;
                opcion.textContent = producto.nombre + ' (stock: ' + producto.stock + ')';
                select.appendChild(opcion);
            });
            select.value = seleccionado;
        } catch (error) {
            UI.toast('No se pudieron cargar los productos. ' + error.message, 'danger');
        }
    }

    function filaVacia(mensaje) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'inventario-vacio';
        td.textContent = mensaje;
        tr.appendChild(td);
        return tr;
    }

    function dibujarAlertas(alertas) {
        const cuerpo = document.getElementById('tbodyAlertas');
        cuerpo.replaceChildren();

        if (alertas.length === 0) {
            cuerpo.appendChild(filaVacia('No hay productos con stock bajo.'));
            return;
        }

        alertas.forEach((alerta) => {
            const tr = document.createElement('tr');
            tr.appendChild(celda(alerta.nombre));
            tr.appendChild(celda(alerta.categoria));

            const stock = document.createElement('td');
            stock.className = 'text-end';
            const insignia = document.createElement('span');
            insignia.className = 'badge ' + (alerta.stock === 0 ? 'text-bg-danger' : 'text-bg-warning');
            insignia.textContent = alerta.stock;
            stock.appendChild(insignia);
            tr.appendChild(stock);

            tr.appendChild(celda(alerta.stockMinimo, 'text-end'));

            const accion = document.createElement('td');
            accion.className = 'text-end inventario-acciones';
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'btn btn-sm btn-outline-primary';
            boton.textContent = 'Reponer';
            boton.dataset.id = alerta.idProducto;
            accion.appendChild(boton);
            tr.appendChild(accion);

            cuerpo.appendChild(tr);
        });
    }

    async function cargarAlertas() {
        try {
            const alertas = await Api.get('/api/inventario/alertas');
            dibujarAlertas(alertas);
        } catch (error) {
            document.getElementById('tbodyAlertas').replaceChildren(filaVacia('No se pudieron cargar las alertas.'));
            UI.toast(error.message, 'danger');
        }
    }

    async function registrar(evento) {
        evento.preventDefault();
        mostrarError('');

        const idProducto = Number(document.getElementById('ingresoProducto').value);
        const cantidad = Number(document.getElementById('ingresoCantidad').value);
        const motivo = document.getElementById('ingresoMotivo').value.trim();

        if (!idProducto) {
            mostrarError('Selecciona un producto.');
            return;
        }
        if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 100000) {
            mostrarError('La cantidad debe ser un entero entre 1 y 100000.');
            return;
        }

        const boton = document.getElementById('btnRegistrarIngreso');
        boton.disabled = true;
        try {
            const respuesta = await Api.post('/api/inventario/ingreso', {
                idProducto,
                cantidad,
                motivo: motivo || null
            });
            UI.toast('Ingreso registrado. Stock nuevo: ' + respuesta.stockNuevo, 'success');
            document.getElementById('ingresoProducto').value = '';
            document.getElementById('ingresoCantidad').value = '';
            document.getElementById('ingresoMotivo').value = '';
            await Promise.all([cargarProductos(), cargarAlertas()]);
        } catch (error) {
            mostrarError(error.message);
        } finally {
            boton.disabled = false;
        }
    }

    function reponer(idProducto) {
        document.getElementById('ingresoProducto').value = idProducto;
        document.getElementById('ingresoCantidad').focus();
    }

    function enlazarEventos() {
        document.getElementById('formIngreso').addEventListener('submit', registrar);

        document.getElementById('tbodyAlertas').addEventListener('click', (evento) => {
            const boton = evento.target.closest('button[data-id]');
            if (boton) {
                reponer(boton.dataset.id);
            }
        });
    }

    async function init() {
        const actual = Auth.requerir(['Vendedor', 'Administrador']);
        if (!actual) {
            return;
        }

        Auth.aplicarMenu();
        enlazarEventos();
        await Promise.all([cargarProductos(), cargarAlertas()]);
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => Inventario.init());
