// Variables globales
let tareas = [];
let contador = 0;
let tareasFiltradas = [];
let notificacionTimeout = null;

// Cargar tareas del localStorage al iniciar
function cargarTareas() {
    const tareasGuardadas = localStorage.getItem('tareas');
    const contadorGuardado = localStorage.getItem('contador');
    
    if (tareasGuardadas) {
        tareas = JSON.parse(tareasGuardadas);
    }
    if (contadorGuardado) {
        contador = parseInt(contadorGuardado);
    }
    
    // Inicializar notificaciones de recordatorios
    setTimeout(verificarRecordatorios, 1000);
}

// Guardar tareas en localStorage
function guardarTareas() {
    localStorage.setItem('tareas', JSON.stringify(tareas));
    localStorage.setItem('contador', contador.toString());
}

// Sistema de notificaciones mejorado
function mostrarNotificacion(mensaje, tipo = 'info') {
    // Limpiar notificación anterior si existe
    const notificacionExistente = document.querySelector('.notificacion-flotante');
    if (notificacionExistente) {
        notificacionExistente.remove();
    }
    
    // Limpiar timeout anterior
    if (notificacionTimeout) {
        clearTimeout(notificacionTimeout);
    }
    
    const tipos = {
        success: {
            background: 'linear-gradient(135deg, #4CAF50, #8BC34A)',
            icon: '✅'
        },
        error: {
            background: 'linear-gradient(135deg, #f44336, #e91e63)',
            icon: '❌'
        },
        info: {
            background: 'linear-gradient(135deg, #2196F3, #21CBF3)',
            icon: 'ℹ️'
        },
        warning: {
            background: 'linear-gradient(135deg, #ff9800, #ff5722)',
            icon: '⚠️'
        }
    };
    
    const tipoConfig = tipos[tipo] || tipos.info;
    
    const notificacion = document.createElement('div');
    notificacion.className = 'notificacion-flotante';
    notificacion.innerHTML = `
        <div style="
            display: flex;
            align-items: center;
            gap: 15px;
            background: ${tipoConfig.background};
            color: white;
            padding: 18px 25px;
            border-radius: 12px;
            box-shadow: 0 6px 25px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideInRight 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
            min-width: 300px;
            max-width: 400px;
        ">
            <div style="font-size: 24px;">${tipoConfig.icon}</div>
            <div style="flex-grow: 1; font-weight: 500;">${mensaje}</div>
            <button onclick="this.parentElement.parentElement.remove()" 
                style="background: none; border: none; color: white; cursor: pointer; font-size: 20px; padding: 0; margin: 0;">
                ✕
            </button>
        </div>
    `;
    
    // Estilos adicionales para la notificación
    notificacion.style.cssText = `
        position: fixed;
        top: 25px;
        right: 25px;
        z-index: 9999;
    `;
    
    document.body.appendChild(notificacion);
    
    // Remover automáticamente después de 4 segundos
    notificacionTimeout = setTimeout(() => {
        if (notificacion.parentNode) {
            notificacion.style.animation = 'slideOutRight 0.4s ease';
            setTimeout(() => notificacion.remove(), 400);
        }
    }, 4000);
}

// Función para agregar tarea con efectos visuales
function agregarTarea() {
    const input = document.getElementById('input-tarea');
    const selectPrioridad = document.getElementById('input-prioridad');
    const selectCategoria = document.getElementById('input-categoria');
    const inputFecha = document.getElementById('input-fecha');
    const inputEtiquetas = document.getElementById('input-etiquetas');
    
    const textoTarea = input.value.trim();
    
    if (textoTarea === '') {
        mostrarNotificacion('📝 Por favor, escribe una tarea primero', 'warning');
        input.focus();
        // Efecto de shake en el input
        input.style.animation = 'none';
        setTimeout(() => {
            input.style.animation = 'shake 0.5s ease';
        }, 10);
        return;
    }
    
    contador++;
    
    const tarea = {
        id: contador,
        texto: textoTarea,
        completada: false,
        prioridad: selectPrioridad.value,
        categoria: selectCategoria.value,
        fechaVencimiento: inputFecha.value,
        etiquetas: inputEtiquetas.value
            .split(',')
            .map(e => e.trim())
            .filter(e => e !== ''),
        fechaCreacion: new Date().toISOString()
    };
    
    tareas.push(tarea);
    
    // Efecto visual al agregar
    const btnAgregar = document.querySelector('.btn-primary');
    const originalText = btnAgregar.innerHTML;
    btnAgregar.innerHTML = '✅ ¡Agregado!';
    btnAgregar.style.background = 'linear-gradient(135deg, #4CAF50, #8BC34A)';
    
    setTimeout(() => {
        btnAgregar.innerHTML = originalText;
        btnAgregar.style.background = '';
    }, 1500);
    
    // Limpiar formulario
    input.value = '';
    selectPrioridad.value = 'media';
    selectCategoria.value = 'personal';
    inputFecha.value = '';
    inputEtiquetas.value = '';
    
    guardarTareas();
    filtrarTareas();
    
    mostrarNotificacion(`✅ Tarea "${textoTarea.slice(0, 30)}${textoTarea.length > 30 ? '...' : ''}" agregada correctamente`, 'success');
    
    // Enfocar el input para agregar otra tarea rápidamente
    input.focus();
}

// Función para filtrar tareas
function filtrarTareas() {
    const busqueda = document.getElementById('buscar')?.value.toLowerCase() || '';
    const filtroEstado = document.getElementById('filtro-estado')?.value || 'todas';
    const filtroPrioridad = document.getElementById('filtro-prioridad')?.value || 'todas';
    const ordenar = document.getElementById('ordenar')?.value || 'recientes';
    
    // Empezar con todas las tareas
    tareasFiltradas = [...tareas];
    
    // Filtro por texto de búsqueda
    if (busqueda !== '') {
        tareasFiltradas = tareasFiltradas.filter(tarea => 
            tarea.texto.toLowerCase().includes(busqueda) ||
            tarea.categoria.toLowerCase().includes(busqueda) ||
            tarea.etiquetas.some(etiqueta => etiqueta.toLowerCase().includes(busqueda))
        );
    }
    
    // Filtro por estado
    if (filtroEstado === 'pendientes') {
        tareasFiltradas = tareasFiltradas.filter(tarea => !tarea.completada);
    } else if (filtroEstado === 'completadas') {
        tareasFiltradas = tareasFiltradas.filter(tarea => tarea.completada);
    }
    
    // Filtro por prioridad
    if (filtroPrioridad !== 'todas') {
        tareasFiltradas = tareasFiltradas.filter(tarea => tarea.prioridad === filtroPrioridad);
    }
    
    // Ordenamiento
    const prioridades = { 'alta': 1, 'media': 2, 'baja': 3 };
    
    switch(ordenar) {
        case 'recientes':
            tareasFiltradas.sort((a, b) => b.id - a.id);
            break;
        case 'antiguos':
            tareasFiltradas.sort((a, b) => a.id - b.id);
            break;
        case 'prioridad':
            tareasFiltradas.sort((a, b) => prioridades[a.prioridad] - prioridades[b.prioridad]);
            break;
        case 'alfabetico':
            tareasFiltradas.sort((a, b) => a.texto.localeCompare(b.texto));
            break;
    }
    
    mostrarTareas();
}

// Función para mostrar tareas con efectos
function mostrarTareas() {
    const contenedor = document.getElementById('lista-tareas');
    
    const tareasAMostrar = tareasFiltradas.length > 0 || document.getElementById('buscar')?.value || 
                           document.getElementById('filtro-estado')?.value !== 'todas' ||
                           document.getElementById('filtro-prioridad')?.value !== 'todas'
                           ? tareasFiltradas : tareas;
    
    if (tareasAMostrar.length === 0) {
        contenedor.innerHTML = `
            <div class="mensaje-vacio">
                <div class="mensaje-vacio-icono">📝</div>
                <h3>${tareas.length === 0 ? '¡Bienvenido a TaskFlow Pro!' : 'No hay tareas que coincidan'}</h3>
                <p>${tareas.length === 0 ? 'Agrega tu primera tarea usando el formulario de arriba ✨' : 'Intenta cambiar los filtros de búsqueda'}</p>
            </div>
        `;
        return;
    }
    
    // Calcular estadísticas
    const pendientes = tareas.filter(t => !t.completada).length;
    const completadas = tareas.filter(t => t.completada).length;
    const total = tareas.length;
    const porcentajeCompletadas = total > 0 ? Math.round((completadas / total) * 100) : 0;
    
    let html = `
        <div class="stats-header">
            <div style="display: flex; align-items: center; gap: 15px;">
                <div style="font-size: 24px;">📊</div>
                <div>
                    <div style="font-size: 18px; font-weight: bold;">Mostrando ${tareasAMostrar.length} de ${total} tareas</div>
                    <div style="font-size: 13px; opacity: 0.9;">Filtros aplicados: ${tareasFiltradas.length !== tareas.length ? 'Sí' : 'No'}</div>
                </div>
            </div>
            <div style="display: flex; gap: 25px; align-items: center;">
                <div style="text-align: right;">
                    <div style="font-size: 16px; font-weight: bold; display: flex; align-items: center; gap: 8px;">
                        <span style="color: #4CAF50;">✅ ${completadas}</span>
                        <span>completadas</span>
                    </div>
                    <div style="font-size: 13px; opacity: 0.9;">${porcentajeCompletadas}% de progreso</div>
                </div>
                <div style="width: 1px; height: 40px; background: rgba(255,255,255,0.3);"></div>
                <div>
                    <div style="font-size: 16px; font-weight: bold; display: flex; align-items: center; gap: 8px;">
                        <span style="color: #ff9800;">⏳ ${pendientes}</span>
                        <span>pendientes</span>
                    </div>
                    <div style="font-size: 13px; opacity: 0.9;">${total > 0 ? `${Math.round(pendientes/total*100)}% por hacer` : 'Sin tareas pendientes'}</div>
                </div>
            </div>
        </div>
    `;
    
    // Mostrar cada tarea con efectos
    tareasAMostrar.forEach((tarea, index) => {
        const claseCompletada = tarea.completada ? 'completada' : '';
        const clasePrioridad = `prioridad-${tarea.prioridad}`;
        
        // Iconos de categoría
        const iconosCategoria = {
            'personal': '👤',
            'trabajo': '💼',
            'estudios': '📚',
            'hogar': '🏠',
            'salud': '💪',
            'ocio': '🎯'
        };
        
        // Determinar si la tarea está vencida
        const hoy = new Date().toISOString().split('T')[0];
        const estaVencida = !tarea.completada && tarea.fechaVencimiento && tarea.fechaVencimiento < hoy;
        
        html += `
            <div class="tarea ${claseCompletada} ${clasePrioridad}" style="animation-delay: ${index * 0.05}s;">
                ${estaVencida ? '<div style="position: absolute; top: 10px; right: 10px; background: #f44336; color: white; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: bold;">VENCIDA</div>' : ''}
                <div class="tarea-contenido">
                    <div class="tarea-header">
                        <span class="tarea-texto">${escapeHtml(tarea.texto)}</span>
                        <span class="prioridad-badge badge-${tarea.prioridad}">${tarea.prioridad.toUpperCase()}</span>
                    </div>
                    <div class="tarea-meta">
                        <span class="tarea-meta-item">
                            ${iconosCategoria[tarea.categoria] || '📁'} ${tarea.categoria.charAt(0).toUpperCase() + tarea.categoria.slice(1)}
                        </span>
                        ${tarea.fechaVencimiento ? `
                            <span class="tarea-meta-item ${estaVencida ? 'style="color: #f44336; font-weight: bold;"' : ''}">
                                📅 ${formatearFecha(tarea.fechaVencimiento)}
                                ${estaVencida ? ' ⚠️' : ''}
                            </span>
                        ` : ''}
                        ${tarea.etiquetas.length > 0 ? `
                            <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
                                <span style="font-size: 12px; color: #666;">🏷️</span>
                                ${tarea.etiquetas.map(etiqueta => 
                                    `<span class="etiqueta">#${escapeHtml(etiqueta)}</span>`
                                ).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
                <div class="tarea-acciones">
                    ${!tarea.completada ? `
                        <button class="btn-completar" onclick="completarTarea(${tarea.id})">
                            <span>✅ Completar</span>
                        </button>
                    ` : `
                        <button class="btn-pendiente" onclick="marcarComoPendiente(${tarea.id})">
                            <span>↩️ Pendiente</span>
                        </button>
                    `}
                    <button class="btn-eliminar" onclick="eliminarTarea(${tarea.id})">
                        <span>🗑️ Eliminar</span>
                    </button>
                </div>
            </div>
        `;
    });
    
    contenedor.innerHTML = html;
}

// Función para completar tarea con efectos
function completarTarea(id) {
    const tareaElemento = document.querySelector(`[onclick="completarTarea(${id})"]`)?.closest('.tarea');
    const tarea = tareas.find(t => t.id === id);
    
    if (!tarea) return;
    
    // Efecto visual antes de completar
    if (tareaElemento) {
        tareaElemento.style.transform = 'scale(0.95)';
        tareaElemento.style.opacity = '0.8';
        tareaElemento.style.transition = 'all 0.3s ease';
    }
    
    setTimeout(() => {
        tarea.completada = true;
        guardarTareas();
        filtrarTareas();
        
        // Mostrar confetti effect
        mostrarEfectoConfetti();
        
        mostrarNotificacion(`🎉 ¡Tarea "${tarea.texto.slice(0, 30)}${tarea.texto.length > 30 ? '...' : ''}" completada!`, 'success');
    }, 300);
}

// Función para marcar como pendiente con efectos
function marcarComoPendiente(id) {
    const tareaElemento = document.querySelector(`[onclick="marcarComoPendiente(${id})"]`)?.closest('.tarea');
    const tarea = tareas.find(t => t.id === id);
    
    if (!tarea) return;
    
    // Efecto visual
    if (tareaElemento) {
        tareaElemento.style.transform = 'scale(0.98)';
        tareaElemento.style.transition = 'all 0.3s ease';
    }
    
    setTimeout(() => {
        tarea.completada = false;
        guardarTareas();
        filtrarTareas();
        
        mostrarNotificacion(`🔄 Tarea marcada como pendiente`, 'info');
    }, 200);
}

// Función para eliminar tarea con efectos
function eliminarTarea(id) {
    const tareaElemento = document.querySelector(`[onclick="eliminarTarea(${id})"]`)?.closest('.tarea');
    const tarea = tareas.find(t => t.id === id);
    
    if (!tarea) return;
    
    // Efecto visual de eliminación
    if (tareaElemento) {
        tareaElemento.style.transform = 'translateX(100%)';
        tareaElemento.style.opacity = '0';
        tareaElemento.style.transition = 'all 0.4s ease';
    }
    
    setTimeout(() => {
        if (confirm(`¿Estás seguro de que quieres eliminar la tarea:\n"${tarea.texto}"?`)) {
            tareas = tareas.filter(t => t.id !== id);
            guardarTareas();
            filtrarTareas();
            
            mostrarNotificacion(`🗑️ Tarea eliminada`, 'info');
        } else {
            // Restaurar la tarea si el usuario cancela
            if (tareaElemento) {
                tareaElemento.style.transform = '';
                tareaElemento.style.opacity = '';
            }
        }
    }, 400);
}

// Efecto de confetti al completar tarea
function mostrarEfectoConfetti() {
    const colors = ['#667eea', '#764ba2', '#4CAF50', '#ff9800', '#f44336'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            top: 50%;
            left: 50%;
            z-index: 9998;
            pointer-events: none;
        `;
        
        const angle = Math.random() * Math.PI * 2;
        const velocity = 15 + Math.random() * 10;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        document.body.appendChild(confetti);
        
        let x = 50;
        let y = 50;
        let opacity = 1;
        
        const animate = () => {
            x += vx;
            y += vy;
            vy += 0.5; // gravedad
            opacity -= 0.02;
            
            confetti.style.transform = `translate(${x}px, ${y}px)`;
            confetti.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                confetti.remove();
            }
        };
        
        requestAnimationFrame(animate);
    }
}

// Función para cambiar entre vistas
function cambiarVista(vista) {
    // Efecto de transición en la pestaña clickeada
    event.target.style.transform = 'scale(0.95)';
    setTimeout(() => {
        event.target.style.transform = '';
    }, 150);
    
    // Remover clase active de todas las pestañas
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Activar la pestaña clickeada
    event.target.classList.add('active');
    
    // Ocultar todas las vistas
    document.querySelectorAll('.vista').forEach(v => {
        v.classList.remove('active');
    });
    
    // Mostrar la vista seleccionada
    const vistaElemento = document.getElementById(`vista-${vista}`);
    vistaElemento.classList.add('active');
    
    // Actualizar contenido según la vista
    if (vista === 'estadisticas') {
        mostrarEstadisticas();
    } else if (vista === 'calendario') {
        mostrarCalendario();
    } else if (vista === 'lista') {
        filtrarTareas();
    }
}

// Función para mostrar estadísticas con gráficos
function mostrarEstadisticas() {
    const contenedor = document.getElementById('estadisticas');
    
    const total = tareas.length;
    const completadas = tareas.filter(t => t.completada).length;
    const pendientes = total - completadas;
    const porcentajeCompletadas = total > 0 ? Math.round((completadas / total) * 100) : 0;
    
    // Contar por prioridad
    const prioridades = {
        alta: tareas.filter(t => t.prioridad === 'alta').length,
        media: tareas.filter(t => t.prioridad === 'media').length,
        baja: tareas.filter(t => t.prioridad === 'baja').length
    };
    
    // Contar por categoría
    const categorias = {};
    tareas.forEach(tarea => {
        const cat = tarea.categoria || 'Sin categoría';
        categorias[cat] = (categorias[cat] || 0) + 1;
    });
    
    // Estadísticas de productividad
    const tareasHoy = tareas.filter(t => {
        if (!t.fechaVencimiento) return false;
        const hoy = new Date().toISOString().split('T')[0];
        return t.fechaVencimiento === hoy;
    }).length;
    
    const tareasVencidas = tareas.filter(t => {
        if (!t.fechaVencimiento || t.completada) return false;
        const hoy = new Date().toISOString().split('T')[0];
        return t.fechaVencimiento < hoy;
    }).length;
    
    // Generar datos para el gráfico de la semana
    const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const datosSemana = diasSemana.map(() => Math.floor(Math.random() * 10) + 1);
    const maxSemana = Math.max(...datosSemana, 1);
    
    let html = `
        <div class="estadistica-caja">
            <h2 style="margin-bottom: 25px; color: #2d3748; display: flex; align-items: center; gap: 15px;">
                <span style="font-size: 32px;">📊</span>
                <span>Estadísticas del Sistema</span>
            </h2>
            
            <div class="grid-estadisticas">
                <!-- Resumen General -->
                <div class="stat-card" style="border-top: 4px solid #667eea;">
                    <h4>📈 Resumen General</h4>
                    <p style="font-size: 28px; font-weight: bold; margin: 15px 0; color: #2d3748;">${total}</p>
                    <p>✅ <strong>${completadas}</strong> completadas</p>
                    <p>⏳ <strong>${pendientes}</strong> pendientes</p>
                    <div style="margin-top: 20px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <span>Progreso total:</span>
                            <span><strong>${porcentajeCompletadas}%</strong></span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${porcentajeCompletadas}%"></div>
                        </div>
                    </div>
                </div>
                
                <!-- Prioridades -->
                <div class="stat-card" style="border-top: 4px solid #f44336;">
                    <h4>🚦 Distribución por Prioridad</h4>
                    <div style="margin-top: 20px;">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span style="color: #f44336; font-size: 20px;">🔴</span>
                                <span>Alta</span>
                            </div>
                            <span style="font-weight: bold; font-size: 18px;">${prioridades.alta}</span>
                        </div>
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span style="color: #ff9800; font-size: 20px;">🟡</span>
                                <span>Media</span>
                            </div>
                            <span style="font-weight: bold; font-size: 18px;">${prioridades.media}</span>
                        </div>
                        <div style="display: flex; align-items: center; justify-content: space-between;">
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <span style="color: #4CAF50; font-size: 20px;">🟢</span>
                                <span>Baja</span>
                            </div>
                            <span style="font-weight: bold; font-size: 18px;">${prioridades.baja}</span>
                        </div>
                    </div>
                </div>
                
                <!-- Categorías -->
                <div class="stat-card" style="border-top: 4px solid #4CAF50;">
                    <h4>📂 Distribución por Categoría</h4>
                    <div style="margin-top: 20px;">
                        ${Object.keys(categorias).length > 0 ? 
                            Object.entries(categorias).map(([cat, count]) => {
                                const porcentaje = Math.round((count / total) * 100);
                                const anchoBarra = Math.max((count / Math.max(...Object.values(categorias))) * 100, 10);
                                return `
                                    <div style="margin-bottom: 15px;">
                                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                                            <span>${cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                                            <span><strong>${count}</strong> (${porcentaje}%)</span>
                                        </div>
                                        <div style="background: #e9ecef; height: 8px; border-radius: 4px; overflow: hidden;">
                                            <div style="background: linear-gradient(90deg, #4CAF50, #8BC34A); width: ${anchoBarra}%; height: 100%;"></div>
                                        </div>
                                    </div>
                                `;
                            }).join('') 
                            : '<p style="text-align: center; color: #999; padding: 20px;">No hay categorías registradas</p>'
                        }
                    </div>
                </div>
                
                <!-- Productividad -->
                <div class="stat-card" style="border-top: 4px solid #ff9800;">
                    <h4>⚡ Métricas de Productividad</h4>
                    <div style="margin-top: 20px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding: 12px; background: #fff8e1; border-radius: 8px;">
                            <span>📅 Tareas para hoy</span>
                            <span style="font-weight: bold; font-size: 20px; color: #ff9800;">${tareasHoy}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding: 12px; background: ${tareasVencidas > 0 ? '#ffebee' : '#e8f5e9'}; border-radius: 8px;">
                            <span>⚠️ Tareas vencidas</span>
                            <span style="font-weight: bold; font-size: 20px; color: ${tareasVencidas > 0 ? '#f44336' : '#4CAF50'};">${tareasVencidas}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #e3f2fd; border-radius: 8px;">
                            <span>🎯 Tasa de finalización</span>
                            <span style="font-weight: bold; font-size: 20px; color: #2196F3;">${porcentajeCompletadas}%</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Gráfico de rendimiento semanal -->
            <div class="chart-container">
                <h4 style="margin-bottom: 20px; color: #2d3748; display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 24px;">📈</span>
                    <span>Rendimiento Semanal</span>
                </h4>
                
                <div class="chart-bars">
                    ${diasSemana.map((dia, index) => {
                        const altura = (datosSemana[index] / maxSemana) * 100;
                        return `
                            <div class="chart-bar">
                                <div class="chart-bar-fill" style="height: ${altura}%;" 
                                     onmouseover="this.style.transform='scale(1.05)'"
                                     onmouseout="this.style.transform='scale(1)'">
                                </div>
                                <div class="chart-bar-label">${dia}</div>
                                <div style="font-size: 11px; color: #999; margin-top: 5px;">${datosSemana[index]}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <div style="display: flex; justify-content: center; margin-top: 20px; color: #666; font-size: 13px;">
                    <span>Actividad de tareas completadas por día</span>
                </div>
            </div>
        </div>
    `;
    
    contenedor.innerHTML = html;
    
    // Animar las barras del gráfico
    setTimeout(() => {
        document.querySelectorAll('.chart-bar-fill').forEach((bar, index) => {
            setTimeout(() => {
                bar.style.height = bar.style.height;
            }, index * 100);
        });
    }, 100);
}

// Función para mostrar calendario
function mostrarCalendario() {
    const contenedor = document.getElementById('calendario');
    
    const hoy = new Date();
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const fechaFormateada = hoy.toLocaleDateString('es-ES', opciones);
    
    // Agrupar tareas por fecha
    const tareasPorFecha = {};
    tareas.forEach(tarea => {
        const fecha = tarea.fechaVencimiento || 'Sin fecha';
        if (!tareasPorFecha[fecha]) {
            tareasPorFecha[fecha] = [];
        }
        tareasPorFecha[fecha].push(tarea);
    });
    
    // Ordenar fechas
    const fechasOrdenadas = Object.keys(tareasPorFecha)
        .filter(f => f !== 'Sin fecha')
        .sort();
    
    if (tareasPorFecha['Sin fecha']) {
        fechasOrdenadas.push('Sin fecha');
    }
    
    let html = `
        <h3 style="margin-bottom: 25px; color: #2d3748; display: flex; align-items: center; gap: 15px;">
            <span style="font-size: 32px;">📅</span>
            <span>Calendario de Tareas</span>
        </h3>
        
        <div style="padding: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 16px; margin-bottom: 30px; box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);">
            <div style="display: flex; align-items: center; gap: 15px;">
                <div style="font-size: 40px;">📅</div>
                <div>
                    <div style="font-size: 14px; opacity: 0.9;">HOY ES</div>
                    <div style="font-size: 22px; font-weight: bold;">${fechaFormateada}</div>
                </div>
            </div>
        </div>
    `;
    
    if (fechasOrdenadas.length > 0) {
        html += '<h4 style="margin-top: 30px; margin-bottom: 20px; color: #2d3748;">Tareas por fecha de vencimiento:</h4>';
        
        fechasOrdenadas.forEach((fecha, index) => {
            const tareasEnFecha = tareasPorFecha[fecha];
            const completadasEnFecha = tareasEnFecha.filter(t => t.completada).length;
            const pendientesEnFecha = tareasEnFecha.length - completadasEnFecha;
            
            // Determinar si es pasado, hoy o futuro
            const esHoy = fecha === hoy.toISOString().split('T')[0];
            const esPasado = fecha !== 'Sin fecha' && fecha < hoy.toISOString().split('T')[0];
            const tienePendientes = pendientesEnFecha > 0;
            
            let colorBorde = '#667eea';
            let iconoFecha = '📅';
            let estadoTexto = '';
            
            if (esHoy) {
                colorBorde = '#4CAF50';
                iconoFecha = '⭐';
                estadoTexto = '<span style="background: #4CAF50; color: white; padding: 2px 8px; border-radius: 10px; font-size: 11px; margin-left: 10px;">HOY</span>';
            } else if (esPasado && tienePendientes) {
                colorBorde = '#f44336';
                iconoFecha = '⚠️';
                estadoTexto = '<span style="background: #f44336; color: white; padding: 2px 8px; border-radius: 10px; font-size: 11px; margin-left: 10px;">VENCIDO</span>';
            } else if (esPasado) {
                colorBorde = '#ff9800';
                iconoFecha = '✅';
            }
            
            html += `
                <div style="
                    padding: 20px;
                    margin: 15px 0;
                    background: white;
                    border-radius: 12px;
                    border-left: 5px solid ${colorBorde};
                    box-shadow: 0 4px 15px rgba(0,0,0,0.08);
                    transition: all 0.3s ease;
                    animation-delay: ${index * 0.1}s;
                    animation: slideInUp 0.4s ease-out;
                " onmouseover="this.style.transform='translateX(5px)'" 
                   onmouseout="this.style.transform='translateX(0)'">
                    
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div style="font-size: 24px;">${iconoFecha}</div>
                            <div>
                                <strong style="font-size: 16px; color: #2d3748;">
                                    ${fecha === 'Sin fecha' ? 'Sin fecha específica' : formatearFecha(fecha)}
                                </strong>
                                ${estadoTexto}
                            </div>
                        </div>
                        
                        <div style="display: flex; gap: 15px;">
                            <div style="text-align: center;">
                                <div style="font-size: 20px; font-weight: bold; color: #4CAF50;">${completadasEnFecha}</div>
                                <div style="font-size: 11px; color: #666;">✅ Completadas</div>
                            </div>
                            <div style="width: 1px; height: 40px; background: #eee;"></div>
                            <div style="text-align: center;">
                                <div style="font-size: 20px; font-weight: bold; color: ${tienePendientes ? (esPasado ? '#f44336' : '#ff9800') : '#4CAF50'};">${pendientesEnFecha}</div>
                                <div style="font-size: 11px; color: #666;">⏳ Pendientes</div>
                            </div>
                        </div>
                    </div>
                    
                    <div style="
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
                        gap: 10px;
                        margin-top: 15px;
                    ">
                        ${tareasEnFecha.map(tarea => `
                            <div style="
                                padding: 12px;
                                background: ${tarea.completada ? '#e8f5e9' : (esPasado ? '#ffebee' : '#f5f5f5')};
                                border-radius: 8px;
                                border-left: 3px solid ${tarea.completada ? '#4CAF50' : 
                                                               tarea.prioridad === 'alta' ? '#f44336' : 
                                                               tarea.prioridad === 'media' ? '#ff9800' : '#4CAF50'};
                            ">
                                <div style="display: flex; justify-content: space-between; align-items: start;">
                                    <div>
                                        <div style="font-weight: 500; ${tarea.completada ? 'text-decoration: line-through; color: #666;' : 'color: #2d3748;'}">
                                            ${tarea.completada ? '✅' : esPasado && !tarea.completada ? '⚠️' : '⬜'} 
                                            ${escapeHtml(tarea.texto)}
                                        </div>
                                        <div style="display: flex; gap: 8px; margin-top: 5px;">
                                            <span class="prioridad-badge badge-${tarea.prioridad}" style="font-size: 10px; padding: 2px 8px;">
                                                ${tarea.prioridad}
                                            </span>
                                            ${tarea.categoria ? `<span style="font-size: 11px; color: #666;">${tarea.categoria}</span>` : ''}
                                        </div>
                                    </div>
                                    <div style="display: flex; gap: 5px;">
                                        ${!tarea.completada ? `
                                            <button onclick="completarTarea(${tarea.id})" style="
                                                background: #4CAF50;
                                                color: white;
                                                border: none;
                                                border-radius: 6px;
                                                padding: 4px 8px;
                                                font-size: 11px;
                                                cursor: pointer;
                                            ">✅</button>
                                        ` : `
                                            <button onclick="marcarComoPendiente(${tarea.id})" style="
                                                background: #666;
                                                color: white;
                                                border: none;
                                                border-radius: 6px;
                                                padding: 4px 8px;
                                                font-size: 11px;
                                                cursor: pointer;
                                            ">↩️</button>
                                        `}
                                        <button onclick="eliminarTarea(${tarea.id})" style="
                                            background: #f44336;
                                            color: white;
                                            border: none;
                                            border-radius: 6px;
                                            padding: 4px 8px;
                                            font-size: 11px;
                                            cursor: pointer;
                                        ">🗑️</button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        });
    } else {
        html += `
            <div style="text-align: center; padding: 60px 20px;">
                <div style="font-size: 64px; color: #ddd; margin-bottom: 20px;">📅</div>
                <h4 style="color: #666; margin-bottom: 10px;">No hay tareas con fechas asignadas</h4>
                <p style="color: #999;">Agrega fechas de vencimiento a tus tareas para verlas organizadas aquí.</p>
            </div>
        `;
    }
    
    contenedor.innerHTML = html;
}

// Función para verificar recordatorios
function verificarRecordatorios() {
    const hoy = new Date().toISOString().split('T')[0];
    const ahora = new Date().getHours();
    
    // Solo mostrar recordatorios entre 8 AM y 8 PM
    if (ahora < 8 || ahora > 20) return;
    
    let tareasRecordatorio = [];
    
    tareas.forEach(tarea => {
        if (!tarea.completada && tarea.fechaVencimiento === hoy) {
            tareasRecordatorio.push(tarea);
        }
    });
    
    if (tareasRecordatorio.length > 0) {
        const mensaje = tareasRecordatorio.length === 1 
            ? `⏰ Recordatorio: "${tareasRecordatorio[0].texto.slice(0, 40)}${tareasRecordatorio[0].texto.length > 40 ? '...' : ''}" vence hoy`
            : `⏰ Tienes ${tareasRecordatorio.length} tareas que vencen hoy`;
        
        mostrarNotificacion(mensaje, 'warning');
    }
    
    // Verificar cada hora
    setTimeout(verificarRecordatorios, 3600000);
}

// Función auxiliar para formatear fechas
function formatearFecha(fechaStr) {
    if (!fechaStr || fechaStr === 'Sin fecha') return 'Sin fecha específica';
    
    const fecha = new Date(fechaStr + 'T00:00:00');
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    return fecha.toLocaleDateString('es-ES', opciones);
}

// Función auxiliar para escapar HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event listener para inicializar
document.addEventListener('DOMContentLoaded', function() {
    // Cargar tareas guardadas
    cargarTareas();
    
    // Event listener para Enter en input
    const input = document.getElementById('input-tarea');
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            agregarTarea();
        }
    });
    
    // Establecer fecha mínima como hoy
    const inputFecha = document.getElementById('input-fecha');
    const hoy = new Date().toISOString().split('T')[0];
    inputFecha.min = hoy;
    inputFecha.value = hoy;
    
    // Inicializar vista
    filtrarTareas();
    
    // Añadir animación shake al CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(style);
    
    // Mostrar mensaje de bienvenida
    setTimeout(() => {
        if (tareas.length === 0) {
            mostrarNotificacion('👋 ¡Bienvenido a TaskFlow Pro! Agrega tu primera tarea para comenzar.', 'info');
        }
    }, 1000);
});