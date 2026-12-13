window.Catalogo = (function () {
    const tamano = 8;
    const estado = { pagina: 1, texto: '', idCategoria: '' };
    let temporizador = null;
    let ultimosItems = [];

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

    function cantidadEnCarrito(idProducto) {
        if (!window.Carrito || typeof window.Carrito.obtenerItems !== 'function') {
            return 0;
        }
        const encontrado = window.Carrito.obtenerItems().find((i) => i.idProducto === idProducto);
        return encontrado ? Number(encontrado.cantidad || 0) : 0;
    }

    function tarjeta(producto, indice) {
        const agotado = producto.stock <= 0;
        const pocoStock = !agotado && producto.stock <= 10;
        const enCarrito = cantidadEnCarrito(producto.idProducto);

        const columna = elemento('div', 'col-sm-6 col-lg-3');
        const card = elemento('article', 'card h-100 border-0 shadow-sm catalogo-card' + (agotado ? ' catalogo-agotado' : ''));

        const media = elemento('div', 'catalogo-media');
        const img = document.createElement('img');
        img.src = UI.resolverImagenProducto(producto.nombre, producto.categoria);
        img.alt = producto.nombre + ' — ' + producto.categoria;
        img.width = 400;
        img.height = 300;
        img.decoding = 'async';
        img.className = 'catalogo-img';
        // Modern Web Guidance (optimize-image-priority): elevate only first 2 LCP candidates; lazy-load below-the-fold without fetchpriority="low"
        if (indice < 2) {
            img.setAttribute('fetchpriority', 'high');
        } else {
            img.loading = 'lazy';
        }
        media.appendChild(img);

        const badgeCat = elemento('span', 'catalogo-badge-cat', producto.categoria);
        media.appendChild(badgeCat);

        if (enCarrito > 0) {
            const badgeCart = elemento('span', 'catalogo-badge-carrito', 'En carrito: ' + enCarrito);
            badgeCart.setAttribute('aria-label', enCarrito + ' unidad(es) en el carrito');
            media.appendChild(badgeCart);
        }

        if (agotado) {
            media.appendChild(elemento('span', 'catalogo-badge-stock is-empty', 'Agotado'));
        } else if (pocoStock) {
            media.appendChild(elemento('span', 'catalogo-badge-stock is-low', 'Últimas ' + producto.stock));
        }

        card.appendChild(media);

        const cuerpo = elemento('div', 'card-body d-flex flex-column p-3');
        cuerpo.appendChild(elemento('h2', 'h6 fw-bold mb-1 catalogo-titulo', producto.nombre));

        const filaInfo = elemento('div', 'd-flex justify-content-between align-items-baseline mb-3 mt-1');
        filaInfo.appendChild(elemento('div', 'catalogo-precio tabular-nums', UI.moneda(producto.precio)));
        const stockTexto = agotado
            ? elemento('span', 'small text-danger fw-semibold', 'Sin stock')
            : elemento('span', 'small text-muted tabular-nums', 'Stock: ' + producto.stock);
        filaInfo.appendChild(stockTexto);
        cuerpo.appendChild(filaInfo);

        const boton = elemento('button', 'btn btn-yipis w-100 mt-auto catalogo-btn-agregar');
        boton.type = 'button';
        boton.disabled = agotado;
        boton.dataset.id = producto.idProducto;
        boton.textContent = agotado
            ? 'No disponible'
            : (enCarrito > 0 ? '+ Agregar otro (' + enCarrito + ')' : '+ Agregar al carrito');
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
            columna.appendChild(elemento('div', 'catalogo-vacio card border-0 shadow-sm', 'No se encontraron productos para los filtros aplicados.'));
            grid.appendChild(columna);
            return;
        }

        items.forEach((producto, indice) => grid.appendChild(tarjeta(producto, indice)));
    }

    function refrescarInsigniasCarrito() {
        if (ultimosItems.length > 0) {
            dibujarTarjetas(ultimosItems);
        }
    }

    function itemPagina(texto, pagina, deshabilitado, activo) {
        const li = elemento('li', 'page-item' + (deshabilitado ? ' disabled' : '') + (activo ? ' active' : ''));
        const boton = elemento('button', 'page-link', texto);
        boton.type = 'button';
        boton.dataset.pagina = pagina;
        boton.disabled = deshabilitado;
        if (activo) {
            boton.setAttribute('aria-current', 'page');
        }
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
            if (resultado.items.length === 0 && estado.pagina > 1) {
                estado.pagina = Math.max(1, resultado.totalPaginas || 1);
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
            const chips = document.getElementById('chipsCategoriasCatalogo');
            categorias.forEach((categoria) => {
                const opcion = document.createElement('option');
                opcion.value = categoria.idCategoria;
                opcion.textContent = categoria.nombre;
                select.appendChild(opcion);

                if (chips) {
                    const chip = elemento('button', 'btn btn-sm yipis-chip', categoria.nombre);
                    chip.type = 'button';
                    chip.dataset.categoriaId = String(categoria.idCategoria);
                    chips.appendChild(chip);
                }
            });
        } catch (error) {
            UI.toast('No se pudieron cargar las categorías. ' + error.message, 'danger');
        }
    }

    function sincronizarChips() {
        const chips = document.getElementById('chipsCategoriasCatalogo');
        if (!chips) return;
        chips.querySelectorAll('button[data-categoria-id]').forEach((btn) => {
            const activo = btn.dataset.categoriaId === String(estado.idCategoria || '');
            btn.classList.toggle('is-active', activo);
            btn.setAttribute('aria-pressed', activo ? 'true' : 'false');
        });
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
                categoria: producto.categoria,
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
            }, 250);
        });

        document.getElementById('catalogoCategoria').addEventListener('change', (evento) => {
            estado.idCategoria = evento.target.value;
            estado.pagina = 1;
            sincronizarChips();
            cargar();
        });

        const chips = document.getElementById('chipsCategoriasCatalogo');
        if (chips) {
            chips.addEventListener('click', (evento) => {
                const btn = evento.target.closest('button[data-categoria-id]');
                if (!btn) return;
                estado.idCategoria = btn.dataset.categoriaId;
                document.getElementById('catalogoCategoria').value = estado.idCategoria;
                estado.pagina = 1;
                sincronizarChips();
                cargar();
            });
        }

        document.getElementById('btnLimpiarCatalogo').addEventListener('click', () => {
            document.getElementById('catalogoTexto').value = '';
            document.getElementById('catalogoCategoria').value = '';
            estado.texto = '';
            estado.idCategoria = '';
            estado.pagina = 1;
            sincronizarChips();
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

        const btnAbrirHeader = document.getElementById('btnAbrirCarritoHeader');
        if (btnAbrirHeader) {
            btnAbrirHeader.addEventListener('click', () => window.Carrito?.abrir?.());
        }

        window.addEventListener('yipis:carrito-actualizado', refrescarInsigniasCarrito);
    }

    async function init() {
        const actual = Auth.requerir();
        if (!actual) {
            return;
        }

        Auth.aplicarMenu();
        enlazarEventos();
        await cargarCategorias();
        sincronizarChips();
        await cargar();
    }

    return { init, cargar };
})();

window.cargarCatalogo = () => Catalogo.cargar();

document.addEventListener('DOMContentLoaded', () => Catalogo.init());
