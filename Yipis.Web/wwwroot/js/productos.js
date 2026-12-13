window.Productos = (function () {
    const tamano = 10;
    const estado = { pagina: 1, texto: '', idCategoria: '' };
    let modal = null;
    let temporizador = null;

    const tbody = () => document.getElementById('tbodyProductos');

    function celda(texto, clase) {
        const td = document.createElement('td');
        td.textContent = texto;
        if (clase) {
            td.className = clase;
        }
        return td;
    }

    function boton(texto, clase, accion, id) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm ' + clase;
        b.textContent = texto;
        b.dataset.accion = accion;
        b.dataset.id = id;
        return b;
    }

    function filaVacia(mensaje) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.className = 'productos-vacio';
        td.textContent = mensaje;
        tr.appendChild(td);
        return tr;
    }

    function dibujarTabla(items) {
        const cuerpo = tbody();
        cuerpo.replaceChildren();

        if (items.length === 0) {
            cuerpo.appendChild(filaVacia('No se encontraron productos.'));
            return;
        }

        items.forEach((producto) => {
            const tr = document.createElement('tr');
            if (producto.stock <= producto.stockMinimo) {
                tr.className = 'producto-stock-bajo';
            }

            const tdNombre = document.createElement('td');
            tdNombre.dataset.label = 'Producto';
            const wrap = document.createElement('div');
            wrap.className = 'd-flex align-items-center gap-2';
            const thumb = document.createElement('img');
            thumb.src = UI.resolverImagenProducto(producto.nombre, producto.categoria);
            thumb.alt = '';
            thumb.width = 40;
            thumb.height = 30;
            thumb.loading = 'lazy';
            thumb.decoding = 'async';
            thumb.className = 'yipis-table-thumb';
            const nombreSpan = document.createElement('span');
            nombreSpan.className = 'fw-semibold';
            nombreSpan.textContent = producto.nombre;
            wrap.append(thumb, nombreSpan);
            tdNombre.appendChild(wrap);
            tr.appendChild(tdNombre);

            const tdCat = celda(producto.categoria);
            tdCat.dataset.label = 'Categoría';
            tr.appendChild(tdCat);

            const tdPrecio = celda(UI.moneda(producto.precio), 'text-end tabular-nums fw-semibold');
            tdPrecio.dataset.label = 'Precio';
            tr.appendChild(tdPrecio);

            const tdStock = document.createElement('td');
            tdStock.className = 'text-end tabular-nums';
            tdStock.dataset.label = 'Stock';
            const badgeStock = document.createElement('span');
            badgeStock.className = 'badge ' + (producto.stock <= producto.stockMinimo ? 'text-bg-warning text-dark' : 'text-bg-success-subtle text-success border border-success-subtle');
            badgeStock.textContent = producto.stock;
            tdStock.appendChild(badgeStock);
            tr.appendChild(tdStock);

            const tdMin = celda(producto.stockMinimo, 'text-end tabular-nums text-muted');
            tdMin.dataset.label = 'Mínimo';
            tr.appendChild(tdMin);

            const acciones = document.createElement('td');
            acciones.className = 'text-end producto-acciones';
            acciones.dataset.label = 'Acciones';
            acciones.appendChild(boton('Editar', 'btn-outline-primary me-1', 'editar', producto.idProducto));
            acciones.appendChild(boton('Eliminar', 'btn-outline-danger', 'eliminar', producto.idProducto));
            tr.appendChild(acciones);

            cuerpo.appendChild(tr);
        });
    }

    function itemPagina(texto, pagina, deshabilitado, activo) {
        const li = document.createElement('li');
        li.className = 'page-item' + (deshabilitado ? ' disabled' : '') + (activo ? ' active' : '');
        const a = document.createElement('button');
        a.type = 'button';
        a.className = 'page-link';
        a.textContent = texto;
        a.dataset.pagina = pagina;
        a.disabled = deshabilitado;
        li.appendChild(a);
        return li;
    }

    function dibujarPaginacion(resultado) {
        const lista = document.getElementById('paginacionProductos');
        lista.replaceChildren();

        const resumen = document.getElementById('resumenProductos');
        if (resultado.totalFilas === 0) {
            resumen.textContent = 'Sin resultados';
            return;
        }

        const desde = (resultado.pagina - 1) * resultado.tamano + 1;
        const hasta = Math.min(resultado.pagina * resultado.tamano, resultado.totalFilas);
        resumen.textContent = 'Mostrando ' + desde + ' a ' + hasta + ' de ' + resultado.totalFilas + ' productos';

        if (resultado.totalPaginas <= 1) {
            return;
        }

        lista.appendChild(itemPagina('Anterior', resultado.pagina - 1, resultado.pagina === 1, false));
        for (let numero = 1; numero <= resultado.totalPaginas; numero++) {
            lista.appendChild(itemPagina(String(numero), numero, false, numero === resultado.pagina));
        }
        lista.appendChild(itemPagina('Siguiente', resultado.pagina + 1, resultado.pagina === resultado.totalPaginas, false));
    }

    async function cargar() {
        const parametros = new URLSearchParams({ pagina: estado.pagina, tamano });
        if (estado.texto) {
            parametros.set('texto', estado.texto);
        }
        if (estado.idCategoria) {
            parametros.set('idCategoria', estado.idCategoria);
        }

        try {
            const resultado = await Api.get('/api/productos?' + parametros.toString());
            if (resultado.items.length === 0 && estado.pagina > 1) {
                estado.pagina = Math.max(1, resultado.totalPaginas || 1);
                return cargar();
            }
            dibujarTabla(resultado.items);
            dibujarPaginacion(resultado);
        } catch (error) {
            tbody().replaceChildren(filaVacia('No se pudo cargar la lista de productos.'));
            UI.toast(error.message, 'danger');
        }
    }

    function llenarSelect(select, categorias, textoInicial) {
        select.replaceChildren();
        const inicial = document.createElement('option');
        inicial.value = '';
        inicial.textContent = textoInicial;
        select.appendChild(inicial);
        categorias.forEach((categoria) => {
            const opcion = document.createElement('option');
            opcion.value = categoria.idCategoria;
            opcion.textContent = categoria.nombre;
            select.appendChild(opcion);
        });
    }

    async function cargarCategorias() {
        try {
            const categorias = await Api.get('/api/categorias/combo');
            llenarSelect(document.getElementById('filtroCategoria'), categorias, 'Todas');
            llenarSelect(document.getElementById('productoCategoria'), categorias, 'Selecciona una categoría');
        } catch (error) {
            UI.toast('No se pudieron cargar las categorías. ' + error.message, 'danger');
        }
    }

    function mostrarErrorModal(mensaje) {
        const caja = document.getElementById('errorProducto');
        caja.textContent = mensaje;
        caja.classList.toggle('d-none', !mensaje);
    }

    function abrirModal(producto) {
        const edicion = Boolean(producto);
        document.getElementById('modalProductoTitulo').textContent = edicion ? 'Editar producto' : 'Nuevo producto';
        document.getElementById('productoId').value = edicion ? producto.idProducto : '';
        document.getElementById('productoNombre').value = edicion ? producto.nombre : '';
        document.getElementById('productoCategoria').value = edicion ? producto.idCategoria : '';
        document.getElementById('productoPrecio').value = edicion ? producto.precio : '';
        document.getElementById('productoStock').value = edicion ? producto.stock : 0;
        document.getElementById('productoStock').disabled = edicion;
        document.getElementById('ayudaStock').classList.toggle('d-none', !edicion);
        document.getElementById('productoStockMinimo').value = edicion ? producto.stockMinimo : 0;
        mostrarErrorModal('');
        modal.show();
    }

    function leerFormulario() {
        return {
            idCategoria: Number(document.getElementById('productoCategoria').value),
            nombre: document.getElementById('productoNombre').value.trim(),
            precio: Number(document.getElementById('productoPrecio').value),
            stock: Number(document.getElementById('productoStock').value),
            stockMinimo: Number(document.getElementById('productoStockMinimo').value)
        };
    }

    function validar(datos) {
        if (!datos.nombre) {
            return 'El nombre es obligatorio.';
        }
        if (!datos.idCategoria) {
            return 'Selecciona una categoría.';
        }
        if (document.getElementById('productoPrecio').value === '' || !(datos.precio >= 0)) {
            return 'El precio debe ser mayor o igual a 0.';
        }
        if (!Number.isInteger(datos.stock) || datos.stock < 0) {
            return 'El stock debe ser un entero mayor o igual a 0.';
        }
        if (!Number.isInteger(datos.stockMinimo) || datos.stockMinimo < 0) {
            return 'El stock mínimo debe ser un entero mayor o igual a 0.';
        }
        return '';
    }

    async function guardar(evento) {
        evento.preventDefault();
        mostrarErrorModal('');

        const datos = leerFormulario();
        const problema = validar(datos);
        if (problema) {
            mostrarErrorModal(problema);
            return;
        }

        const id = document.getElementById('productoId').value;
        const boton = document.getElementById('btnGuardarProducto');
        boton.disabled = true;
        try {
            if (id) {
                await Api.put('/api/productos/' + id, datos);
                UI.toast('Producto actualizado.', 'success');
            } else {
                await Api.post('/api/productos', datos);
                UI.toast('Producto registrado.', 'success');
            }
            modal.hide();
            await cargar();
        } catch (error) {
            mostrarErrorModal(error.message);
        } finally {
            boton.disabled = false;
        }
    }

    async function editar(id) {
        try {
            const producto = await Api.get('/api/productos/' + id);
            abrirModal(producto);
        } catch (error) {
            UI.toast(error.message, 'danger');
        }
    }

    async function eliminar(id) {
        const fila = document.querySelector('button[data-accion="eliminar"][data-id="' + id + '"]').closest('tr');
        const nombre = fila.firstElementChild.textContent.trim();
        if (!(await UI.confirmar('¿Dar de baja el producto "' + nombre + '"?', { titulo: 'Dar de baja producto', textoConfirmar: 'Sí, dar de baja' }))) {
            return;
        }

        try {
            await Api.del('/api/productos/' + id);
            UI.toast('Producto dado de baja.', 'success');
            await cargar();
        } catch (error) {
            UI.toast(error.message, 'danger');
        }
    }

    function enlazarEventos() {
        document.getElementById('btnNuevoProducto').addEventListener('click', () => abrirModal(null));
        document.getElementById('formProducto').addEventListener('submit', guardar);

        document.getElementById('formFiltros').addEventListener('submit', (evento) => evento.preventDefault());

        document.getElementById('filtroTexto').addEventListener('input', (evento) => {
            clearTimeout(temporizador);
            temporizador = setTimeout(() => {
                estado.texto = evento.target.value.trim();
                estado.pagina = 1;
                cargar();
            }, 300);
        });

        document.getElementById('filtroCategoria').addEventListener('change', (evento) => {
            estado.idCategoria = evento.target.value;
            estado.pagina = 1;
            cargar();
        });

        document.getElementById('btnLimpiarFiltros').addEventListener('click', () => {
            document.getElementById('filtroTexto').value = '';
            document.getElementById('filtroCategoria').value = '';
            estado.texto = '';
            estado.idCategoria = '';
            estado.pagina = 1;
            cargar();
        });

        tbody().addEventListener('click', (evento) => {
            const objetivo = evento.target.closest('button[data-accion]');
            if (!objetivo) {
                return;
            }
            const id = objetivo.dataset.id;
            if (objetivo.dataset.accion === 'editar') {
                editar(id);
            } else if (objetivo.dataset.accion === 'eliminar') {
                eliminar(id);
            }
        });

        document.getElementById('paginacionProductos').addEventListener('click', (evento) => {
            const objetivo = evento.target.closest('button[data-pagina]');
            if (!objetivo || objetivo.disabled) {
                return;
            }
            estado.pagina = Number(objetivo.dataset.pagina);
            cargar();
        });
    }

    async function init() {
        const actual = Auth.requerir(['Vendedor', 'Administrador']);
        if (!actual) {
            return;
        }

        Auth.aplicarMenu();
        modal = new bootstrap.Modal(document.getElementById('modalProducto'));
        enlazarEventos();
        await cargarCategorias();
        await cargar();
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => Productos.init());
