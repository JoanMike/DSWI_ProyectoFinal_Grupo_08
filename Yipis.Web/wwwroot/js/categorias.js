window.Categorias = (function () {
    const tamano = 10;
    const estado = { pagina: 1, texto: '' };
    let modal = null;
    let temporizador = null;

    const tbody = () => document.getElementById('tbodyCategorias');

    function celda(texto, clase) {
        const td = document.createElement('td');
        td.textContent = texto || '';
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
        td.colSpan = 3;
        td.className = 'categorias-vacio';
        td.textContent = mensaje;
        tr.appendChild(td);
        return tr;
    }

    function dibujarTabla(items) {
        const cuerpo = tbody();
        cuerpo.replaceChildren();

        if (items.length === 0) {
            cuerpo.appendChild(filaVacia('No se encontraron categorías.'));
            return;
        }

        items.forEach((categoria) => {
            const tr = document.createElement('tr');
            const tdNombre = celda(categoria.nombre, 'fw-semibold');
            tdNombre.dataset.label = 'Nombre';
            tr.appendChild(tdNombre);

            const estadoCelda = document.createElement('td');
            estadoCelda.dataset.label = 'Estado';
            const insignia = document.createElement('span');
            insignia.className = 'badge ' + (categoria.estado ? 'text-bg-success' : 'text-bg-secondary');
            insignia.textContent = categoria.estado ? 'Activa' : 'Inactiva';
            estadoCelda.appendChild(insignia);
            tr.appendChild(estadoCelda);

            const acciones = document.createElement('td');
            acciones.className = 'text-end categorias-acciones';
            acciones.dataset.label = 'Acciones';
            acciones.appendChild(boton('Editar', 'btn-outline-primary me-1', 'editar', categoria.idCategoria));
            acciones.appendChild(boton('Eliminar', 'btn-outline-danger', 'eliminar', categoria.idCategoria));
            tr.appendChild(acciones);

            cuerpo.appendChild(tr);
        });
    }

    function itemPagina(texto, pagina, deshabilitado, activo) {
        const li = document.createElement('li');
        li.className = 'page-item' + (deshabilitado ? ' disabled' : '') + (activo ? ' active' : '');
        const botonPagina = document.createElement('button');
        botonPagina.type = 'button';
        botonPagina.className = 'page-link';
        botonPagina.textContent = texto;
        botonPagina.dataset.pagina = pagina;
        botonPagina.disabled = deshabilitado;
        li.appendChild(botonPagina);
        return li;
    }

    function dibujarPaginacion(resultado) {
        const lista = document.getElementById('paginacionCategorias');
        lista.replaceChildren();

        const resumen = document.getElementById('resumenCategorias');
        if (resultado.totalFilas === 0) {
            resumen.textContent = 'Sin resultados';
            return;
        }

        const desde = (resultado.pagina - 1) * resultado.tamano + 1;
        const hasta = Math.min(resultado.pagina * resultado.tamano, resultado.totalFilas);
        resumen.textContent = 'Mostrando ' + desde + ' a ' + hasta + ' de ' + resultado.totalFilas + ' categorías';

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

        try {
            const resultado = await Api.get('/api/categorias?' + parametros.toString());
            if (resultado.items.length === 0 && estado.pagina > 1) {
                estado.pagina = Math.max(1, resultado.totalPaginas || 1);
                return cargar();
            }
            dibujarTabla(resultado.items);
            dibujarPaginacion(resultado);
        } catch (error) {
            tbody().replaceChildren(filaVacia('No se pudo cargar la lista de categorías.'));
            UI.toast(error.message, 'danger');
        }
    }

    function mostrarErrorModal(mensaje) {
        const caja = document.getElementById('errorCategoria');
        caja.textContent = mensaje;
        caja.classList.toggle('d-none', !mensaje);
    }

    function abrirModal(categoria) {
        const edicion = Boolean(categoria);
        document.getElementById('modalCategoriaTitulo').textContent = edicion ? 'Editar categoría' : 'Nueva categoría';
        document.getElementById('categoriaId').value = edicion ? categoria.idCategoria : '';
        document.getElementById('categoriaNombre').value = edicion ? categoria.nombre : '';
        document.getElementById('categoriaEstado').checked = edicion ? categoria.estado : true;
        mostrarErrorModal('');
        modal.show();
    }

    function leerFormulario() {
        return {
            nombre: document.getElementById('categoriaNombre').value.trim(),
            estado: document.getElementById('categoriaEstado').checked
        };
    }

    function validar(datos) {
        if (!datos.nombre) {
            return 'El nombre es obligatorio.';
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

        const id = document.getElementById('categoriaId').value;
        const botonGuardar = document.getElementById('btnGuardarCategoria');
        botonGuardar.disabled = true;
        try {
            if (id) {
                await Api.put('/api/categorias/' + id, datos);
                UI.toast('Categoría actualizada.', 'success');
            } else {
                await Api.post('/api/categorias', datos);
                UI.toast('Categoría registrada.', 'success');
            }
            modal.hide();
            await cargar();
        } catch (error) {
            mostrarErrorModal(error.message);
        } finally {
            botonGuardar.disabled = false;
        }
    }

    function editar(id) {
        const fila = document.querySelector('button[data-accion="editar"][data-id="' + id + '"]').closest('tr');
        if (!fila) {
            return;
        }

        const celdas = fila.cells;
        abrirModal({
            idCategoria: id,
            nombre: celdas[0].textContent,
            estado: celdas[1].textContent.trim() === 'Activa'
        });
    }

    async function eliminar(id) {
        const fila = document.querySelector('button[data-accion="eliminar"][data-id="' + id + '"]').closest('tr');
        const nombre = fila ? fila.cells[0].textContent : '';
        if (!(await UI.confirmar('¿Dar de baja la categoría "' + nombre + '"?', { titulo: 'Dar de baja categoría', textoConfirmar: 'Sí, dar de baja' }))) {
            return;
        }

        try {
            await Api.del('/api/categorias/' + id);
            UI.toast('Categoría dada de baja.', 'success');
            await cargar();
        } catch (error) {
            UI.toast(error.message, 'danger');
        }
    }

    function enlazarEventos() {
        document.getElementById('btnNuevaCategoria').addEventListener('click', () => abrirModal(null));
        document.getElementById('formCategoria').addEventListener('submit', guardar);
        document.getElementById('formFiltros').addEventListener('submit', (evento) => evento.preventDefault());

        document.getElementById('filtroTexto').addEventListener('input', (evento) => {
            clearTimeout(temporizador);
            temporizador = setTimeout(() => {
                estado.texto = evento.target.value.trim();
                estado.pagina = 1;
                cargar();
            }, 300);
        });

        document.getElementById('btnLimpiarFiltros').addEventListener('click', () => {
            document.getElementById('filtroTexto').value = '';
            estado.texto = '';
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

        document.getElementById('paginacionCategorias').addEventListener('click', (evento) => {
            const objetivo = evento.target.closest('button[data-pagina]');
            if (!objetivo || objetivo.disabled) {
                return;
            }
            estado.pagina = Number(objetivo.dataset.pagina);
            cargar();
        });
    }

    async function init() {
        const actual = Auth.requerir(['Administrador']);
        if (!actual) {
            return;
        }

        Auth.aplicarMenu();
        modal = new bootstrap.Modal(document.getElementById('modalCategoria'));
        enlazarEventos();
        await cargar();
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => Categorias.init());
