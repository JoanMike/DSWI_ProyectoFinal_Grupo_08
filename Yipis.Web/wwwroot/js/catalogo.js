window.Catalogo = (function () {
    const tamano = 8;
    const estado = { pagina: 1, texto: '', idCategoria: '' };
    let temporizador = null;

    function elemento(etiqueta, clase, texto) {
        const nodo = document.createElement(etiqueta);
        if (clase) {
            nodo.className = clase;
        }
        if (texto !== undefined) {
            nodo.textContent = texto;
        }
        return nodo;
    }

    function tarjeta(producto) {
        const agotado = producto.stock <= 0;

        const columna = elemento('div', 'col-sm-6 col-lg-3');
        const card = elemento('div', 'card h-100 border-0 shadow-sm' + (agotado ? ' catalogo-agotado' : ''));

        card.appendChild(elemento('div', 'catalogo-cabecera', producto.nombre.charAt(0).toUpperCase()));

        const cuerpo = elemento('div', 'card-body d-flex flex-column');
        const categoria = elemento('span', 'badge text-bg-light align-self-start mb-2', producto.categoria);
        cuerpo.appendChild(categoria);
        cuerpo.appendChild(elemento('h2', 'h6 mb-1', producto.nombre));
        cuerpo.appendChild(elemento('div', 'catalogo-precio mb-2', UI.moneda(producto.precio)));

        const stock = agotado
            ? elemento('span', 'badge text-bg-secondary align-self-start mb-3', 'Agotado')
            : elemento('span', 'small text-muted mb-3', 'Disponibles: ' + producto.stock);
        cuerpo.appendChild(stock);

        const boton = elemento('button', 'btn btn-yipis mt-auto', 'Agregar al carrito');
        boton.type = 'button';
        boton.disabled = agotado;
        boton.dataset.id = producto.idProducto;
        cuerpo.appendChild(boton);

        card.appendChild(cuerpo);
        columna.appendChild(card);
        return columna;
    }

    function dibujarTarjetas(items) {
        const grid = document.getElementById('gridCatalogo');
        grid.replaceChildren();

        if (items.length === 0) {
            const columna = elemento('div', 'col-12');
            columna.appendChild(elemento('div', 'catalogo-vacio', 'No se encontraron productos.'));
            grid.appendChild(columna);
            return;
        }

        items.forEach((producto) => grid.appendChild(tarjeta(producto)));
    }

    function itemPagina(texto, pagina, deshabilitado, activo) {
        const li = elemento('li', 'page-item' + (deshabilitado ? ' disabled' : '') + (activo ? ' active' : ''));
        const boton = elemento('button', 'page-link', texto);
        boton.type = 'button';
        boton.dataset.pagina = pagina;
        boton.disabled = deshabilitado;
        li.appendChild(boton);
        return li;
    }

    function dibujarPaginacion(resultado) {
        const lista = document.getElementById('paginacionCatalogo');
        lista.replaceChildren();

        const resumen = document.getElementById('resumenCatalogo');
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

    let ultimosItems = [];

    async function cargar() {
        const parametros = new URLSearchParams({ pagina: estado.pagina, tamano });
        if (estado.texto) {
            parametros.set('texto', estado.texto);
        }
        if (estado.idCategoria) {
            parametros.set('idCategoria', estado.idCategoria);
        }

        try {
            const resultado = await Api.get('/api/catalogo?' + parametros.toString());
            if (resultado.items.length === 0 && resultado.totalFilas === 0 && estado.pagina > 1) {
                estado.pagina = 1;
                return cargar();
            }
            ultimosItems = resultado.items;
            dibujarTarjetas(resultado.items);
            dibujarPaginacion(resultado);
        } catch (error) {
            UI.toast(error.message, 'danger');
        }
    }

    async function cargarCategorias() {
        try {
            const categorias = await Api.get('/api/catalogo/categorias');
            const select = document.getElementById('catalogoCategoria');
            categorias.forEach((categoria) => {
                const opcion = document.createElement('option');
                opcion.value = categoria.idCategoria;
                opcion.textContent = categoria.nombre;
                select.appendChild(opcion);
            });
        } catch (error) {
            UI.toast('No se pudieron cargar las categorías. ' + error.message, 'danger');
        }
    }

    function agregar(idProducto) {
        const producto = ultimosItems.find((item) => item.idProducto === idProducto);
        if (!producto) {
            return;
        }

        if (window.Carrito && typeof window.Carrito.agregar === 'function') {
            window.Carrito.agregar({
                idProducto: producto.idProducto,
                nombre: producto.nombre,
                precio: producto.precio,
                stock: producto.stock
            });
            return;
        }

        UI.toast('El carrito aún no está disponible.', 'primary');
    }

    function enlazarEventos() {
        document.getElementById('formFiltrosCatalogo').addEventListener('submit', (evento) => evento.preventDefault());

        document.getElementById('catalogoTexto').addEventListener('input', (evento) => {
            clearTimeout(temporizador);
            temporizador = setTimeout(() => {
                estado.texto = evento.target.value.trim();
                estado.pagina = 1;
                cargar();
            }, 300);
        });

        document.getElementById('catalogoCategoria').addEventListener('change', (evento) => {
            estado.idCategoria = evento.target.value;
            estado.pagina = 1;
            cargar();
        });

        document.getElementById('btnLimpiarCatalogo').addEventListener('click', () => {
            document.getElementById('catalogoTexto').value = '';
            document.getElementById('catalogoCategoria').value = '';
            estado.texto = '';
            estado.idCategoria = '';
            estado.pagina = 1;
            cargar();
        });

        document.getElementById('gridCatalogo').addEventListener('click', (evento) => {
            const boton = evento.target.closest('button[data-id]');
            if (boton && !boton.disabled) {
                agregar(Number(boton.dataset.id));
            }
        });

        document.getElementById('paginacionCatalogo').addEventListener('click', (evento) => {
            const boton = evento.target.closest('button[data-pagina]');
            if (!boton || boton.disabled) {
                return;
            }
            estado.pagina = Number(boton.dataset.pagina);
            cargar();
        });
    }

    async function init() {
        const actual = Auth.requerir();
        if (!actual) {
            return;
        }

        Auth.aplicarMenu();
        enlazarEventos();
        await cargarCategorias();
        await cargar();
    }

    return { init, cargar };
})();

window.cargarCatalogo = () => Catalogo.cargar();

document.addEventListener('DOMContentLoaded', () => Catalogo.init());