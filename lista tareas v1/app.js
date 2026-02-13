var tareas = [];
var contador = 0;
var vistaActual = 'lista';
var tareasFiltradas = [];
var tareaEnEdicion = null;
var historialAcciones = [];

// ============================================
// AGREGAR TAREA (MUY COMPLEJA AHORA)
// ============================================
function agregarTarea() {
    var texto = document.getElementById('input-tarea').value;
    var prioridad = document.getElementById('input-prioridad').value;
    var categoria = document.getElementById('input-categoria').value;
    var fechaInput = document.getElementById('input-fecha').value;
    var etiquetasInput = document.getElementById('input-etiquetas').value;
    
    // Validaciones
    if (!texto || texto.trim() === '') {
        alert('Escribe una tarea');
        return;
    }
    
    // Procesar etiquetas
    var etiquetas = [];
    if (etiquetasInput) {
        var etiquetasArray = etiquetasInput.split(',');
        for (var i = 0; i < etiquetasArray.length; i++) {
            var etiqueta = etiquetasArray[i].trim();
            if (etiqueta !== '') {
                etiquetas.push(etiqueta);
            }
        }
    }
    
    // Crear fecha de vencimiento
    var fechaVencimiento = null;
    if (fechaInput) {
        fechaVencimiento = new Date(fechaInput);
    }
    
    // Incrementar contador
    contador++;
    
    // Crear objeto tarea COMPLEJO
    var tarea = {
        id: contador,
        texto: texto,
        completada: false,
        prioridad: prioridad,
        categoria: categoria,
        fecha: new Date(),
        fechaVencimiento: fechaVencimiento,
        etiquetas: etiquetas,
        subtareas: [],
        notas: '',
        historial: [
            {
                fecha: new Date(),
                accion: 'Tarea creada',
                usuario: 'Usuario'
            }
        ]
    };
    
    // Agregar al array
    tareas.push(tarea);
    
    // Registrar en historial global
    historialAcciones.push({
        fecha: new Date(),
        tipo: 'crear',
        tareaId: tarea.id
    });
    
    // Limpiar formulario
    document.getElementById('input-tarea').value = '';
    document.getElementById('input-etiquetas').value = '';
    document.getElementById('input-fecha').value = '';
    
    // Guardar en localStorage
    guardarEnLocalStorage();
    
    // Actualizar vista
    if (vistaActual === 'lista') {
        filtrarTareas();
    } else if (vistaActual === 'calendario') {
        mostrarCalendario();
    } else if (vistaActual === 'estadisticas') {
        mostrarEstadisticas();
    }
}

// ============================================
// MOSTRAR TAREA (AHORA CON SUBTAREAS)
// ============================================
function mostrarTareas() {
    var contenedor = document.getElementById('lista-tareas');
    contenedor.innerHTML = '';
    
    var tareasAMostrar = tareasFiltradas.length > 0 ? tareasFiltradas : tareas;
    
    if (tareasAMostrar.length === 0) {
        contenedor.innerHTML = '<p class="empty">No hay tareas.</p>';
        return;
    }
    
    for (var i = 0; i < tareasAMostrar.length; i++) {
        var tarea = tareasAMostrar[i];
        
        // Construir HTML (MUY LARGO)
        var html = '<div class="tarea-card prioridad-' + tarea.prioridad + '">';
        
        // Cabecera de la tarea
        html += '<div class="tarea-header">';
        html += '<input type="checkbox" ' + (tarea.completada ? 'checked' : '') + ' onchange="completarTarea(' + tarea.id + ')">';
        html += '<span class="tarea-texto">' + tarea.texto + '</span>';
        html += '<span class="badge-prioridad badge-' + tarea.prioridad + '">' + tarea.prioridad.toUpperCase() + '</span>';
        html += '</div>';
        
        // Información adicional
        html += '<div class="tarea-info">';
        html += '<span class="categoria">📁 ' + tarea.categoria + '</span>';
        
        if (tarea.fechaVencimiento) {
            var fechaFormato = formatearFecha(tarea.fechaVencimiento);
            var esVencida = new Date() > tarea.fechaVencimiento && !tarea.completada;
            html += '<span class="fecha ' + (esVencida ? 'vencida' : '') + '">📅 ' + fechaFormato + '</span>';
        }
        html += '</div>';
        
        // Etiquetas
        if (tarea.etiquetas.length > 0) {
            html += '<div class="etiquetas">';
            for (var j = 0; j < tarea.etiquetas.length; j++) {
                html += '<span class="etiqueta">#' + tarea.etiquetas[j] + '</span>';
            }
            html += '</div>';
        }
        
        // Subtareas
        if (tarea.subtareas.length > 0) {
            html += '<div class="subtareas">';
            html += '<strong>Subtareas:</strong>';
            for (var j = 0; j < tarea.subtareas.length; j++) {
                var subtarea = tarea.subtareas[j];
                html += '<div class="subtarea">';
                html += '<input type="checkbox" ' + (subtarea.completada ? 'checked' : '') + ' onchange="completarSubtarea(' + tarea.id + ',' + subtarea.id + ')">';
                html += '<span>' + subtarea.texto + '</span>';
                html += '</div>';
            }
            html += '</div>';
        }
        
        // Botones de acción
        html += '<div class="tarea-acciones">';
        html += '<button onclick="editarTarea(' + tarea.id + ')">✏️ Editar</button>';
        html += '<button onclick="agregarSubtarea(' + tarea.id + ')">➕ Subtarea</button>';
        html += '<button onclick="verHistorial(' + tarea.id + ')">📜 Historial</button>';
        html += '<button onclick="eliminarTarea(' + tarea.id + ')">🗑️</button>';
        html += '</div>';
        
        html += '</div>';
        
        contenedor.innerHTML += html;
    }
}

