window.Clientes = (function () {
    const tamano = 10;
    const estado = { pagina: 1, texto: '' };
    let modal = null;
    let temporizador = null;

    const tbody = () => document.getElementById('tbodyClientes');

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
        td.colSpan = 5;
        td.className = 'clientes-vacio';
        td.textContent = mensaje;
        tr.appendChild(td);
        return tr;
    }

    function dibujarTabla(items) {
        const cuerpo = tbody();
        cuerpo.replaceChildren();

        if (items.length === 0) {
            cuerpo.appendChild(filaVacia('No se encontraron clientes.'));
            return;
        }

        items.forEach((cliente) => {
            const tr = document.createElement('tr');
            const tdDoc = celda(cliente.documento, 'tabular-nums fw-semibold');
            tdDoc.dataset.label = 'Documento';
            tr.appendChild(tdDoc);
            const tdNom = celda(cliente.nombres);
            tdNom.dataset.label = 'Nombres';
            tr.appendChild(tdNom);
            const tdTel = celda(cliente.telefono || '—');
            tdTel.dataset.label = 'Teléfono';
            tr.appendChild(tdTel);
            const tdCor = celda(cliente.correo || '—');
            tdCor.dataset.label = 'Correo';
            tr.appendChild(tdCor);

            const acciones = document.createElement('td');
            acciones.className = 'text-end clientes-acciones';
            acciones.dataset.label = 'Acciones';
            acciones.appendChild(boton('Editar', 'btn-outline-primary me-1', 'editar', cliente.idCliente));
            acciones.appendChild(boton('Eliminar', 'btn-outline-danger', 'eliminar', cliente.idCliente));
            tr.appendChild(acciones);

            cuerpo.appendChild(tr);
        });
    }

    function itemPagina(texto, pagina, deshabilitado, activo) {
        const li = document.createElement('li');
        li.className = 'page-item' + (deshabilitado ? ' disabled' : '') + (activo ? ' active' : '');
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'page-link';
        boton.textContent = texto;
        boton.dataset.pagina = pagina;
        boton.disabled = deshabilitado;
        li.appendChild(boton);
        return li;
    }

    function dibujarPaginacion(resultado) {
        const lista = document.getElementById('paginacionClientes');
        lista.replaceChildren();

        const resumen = document.getElementById('resumenClientes');
        if (resultado.totalFilas === 0) {
            resumen.textContent = 'Sin resultados';
            return;
        }

        const desde = (resultado.pagina - 1) * resultado.tamano + 1;
        const hasta = Math.min(resultado.pagina * resultado.tamano, resultado.totalFilas);
        resumen.textContent = 'Mostrando ' + desde + ' a ' + hasta + ' de ' + resultado.totalFilas + ' clientes';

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
            const resultado = await Api.get('/api/clientes?' + parametros.toString());
            if (resultado.items.length === 0 && estado.pagina > 1) {
                estado.pagina = Math.max(1, resultado.totalPaginas || 1);
                return cargar();
            }
            dibujarTabla(resultado.items);
            dibujarPaginacion(resultado);
        } catch (error) {
            tbody().replaceChildren(filaVacia('No se pudo cargar la lista de clientes.'));
            UI.toast(error.message, 'danger');
        }
    }

    function mostrarErrorModal(mensaje) {
        const caja = document.getElementById('errorCliente');
        caja.textContent = mensaje;
        caja.classList.toggle('d-none', !mensaje);
    }

    function abrirModal(cliente) {
        const edicion = Boolean(cliente);
        document.getElementById('modalClienteTitulo').textContent = edicion ? 'Editar cliente' : 'Nuevo cliente';
        document.getElementById('clienteId').value = edicion ? cliente.idCliente : '';
        document.getElementById('clienteDocumento').value = edicion ? cliente.documento : '';
        document.getElementById('clienteNombres').value = edicion ? cliente.nombres : '';
        document.getElementById('clienteTelefono').value = edicion ? (cliente.telefono || '') : '';
        document.getElementById('clienteCorreo').value = edicion ? (cliente.correo || '') : '';
        mostrarErrorModal('');
        modal.show();
    }

    function leerFormulario() {
        const telefono = document.getElementById('clienteTelefono').value.trim();
        const correo = document.getElementById('clienteCorreo').value.trim();
        return {
            documento: document.getElementById('clienteDocumento').value.trim(),
            nombres: document.getElementById('clienteNombres').value.trim(),
            telefono: telefono || null,
            correo: correo || null
        };
    }

    function validar(datos) {
        if (!/^\d{8,11}$/.test(datos.documento)) {
            return 'El documento debe tener entre 8 y 11 dígitos.';
        }
        if (!datos.nombres) {
            return 'Los nombres son obligatorios.';
        }
        if (datos.telefono && datos.telefono.length > 15) {
            return 'El teléfono no puede superar los 15 caracteres.';
        }
        if (datos.correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(datos.correo)) {
            return 'El correo no tiene un formato válido.';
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

        const id = document.getElementById('clienteId').value;
        const boton = document.getElementById('btnGuardarCliente');
        boton.disabled = true;
        try {
            if (id) {
                await Api.put('/api/clientes/' + id, datos);
                UI.toast('Cliente actualizado.', 'success');
            } else {
                await Api.post('/api/clientes', datos);
                UI.toast('Cliente registrado.', 'success');
            }
            modal.hide();
            await cargar();
        } catch (error) {
            mostrarErrorModal(error.message);
        } finally {
            boton.disabled = false;
        }
    }

    function editar(id) {
        const fila = document.querySelector('button[data-accion="editar"][data-id="' + id + '"]').closest('tr');
        if (!fila) {
            return;
        }

        const celdas = fila.cells;
        abrirModal({
            idCliente: id,
            documento: celdas[0].textContent,
            nombres: celdas[1].textContent,
            telefono: celdas[2].textContent === '—' ? '' : celdas[2].textContent,
            correo: celdas[3].textContent === '—' ? '' : celdas[3].textContent
        });
    }

    async function eliminar(id) {
        const fila = document.querySelector('button[data-accion="eliminar"][data-id="' + id + '"]').closest('tr');
        const nombre = fila ? fila.cells[1].textContent : '';
        if (!(await UI.confirmar('¿Eliminar al cliente "' + nombre + '"?', { titulo: 'Eliminar cliente', textoConfirmar: 'Sí, eliminar' }))) {
            return;
        }

        try {
            await Api.del('/api/clientes/' + id);
            UI.toast('Cliente eliminado.', 'success');
            await cargar();
        } catch (error) {
            UI.toast(error.message, 'danger');
        }
    }

    function enlazarEventos() {
        document.getElementById('btnNuevoCliente').addEventListener('click', () => abrirModal(null));
        document.getElementById('formCliente').addEventListener('submit', guardar);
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

        document.getElementById('paginacionClientes').addEventListener('click', (evento) => {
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
        modal = new bootstrap.Modal(document.getElementById('modalCliente'));
        enlazarEventos();
        await cargar();
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => Clientes.init());
