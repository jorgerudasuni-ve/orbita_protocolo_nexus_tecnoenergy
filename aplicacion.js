// ============================================================================
// 1. BASE DE DATOS LOCAL EN MEMORIA (Adaptada a la Matriz de Flujo NEXUS)
// ============================================================================
let tareas = [
    { id: "t-1", titulo: "Pruebas y validación", desc: "Descripción técnica de la actividad.", prioridad: "baja", columna: "backlog", fechaFinalizacion: "2026-06-20" },
    { id: "t-2", titulo: "Evaluación y ajuste", desc: "Descripción técnica de la actividad.", prioridad: "baja", columna: "backlog", fechaFinalizacion: "2026-06-22" },
    { id: "t-3", titulo: "Operación y mantenimiento", desc: "Descripción técnica de la actividad.", prioridad: "baja", columna: "backlog", fechaFinalizacion: "2026-06-25" },
    { id: "t-4", titulo: "Desarrollo del software", desc: "Descripción técnica de la actividad.", prioridad: "alta", columna: "diseno", fechaFinalizacion: "2026-06-14" },
    { id: "t-5", titulo: "Investigacion y diseño", desc: "Descripción técnica de la actividad.", prioridad: "media", columna: "validacion", fechaFinalizacion: "2026-06-11" },
    { id: "t-6", titulo: "Planificacion del proyecto", desc: "Descripción técnica de la actividad.", prioridad: "alta", columna: "finalizado", fechaFinalizacion: "2026-06-04" },
    { id: "t-7", titulo: "Inicio de proyecto", desc: "Descripción técnica de la actividad.", prioridad: "alta", columna: "finalizado", fechaFinalizacion: "2026-06-06" }
];

// Al cargar la página por primera vez, inicializamos el ecosistema táctico
window.onload = function() {
    actualizarInterfaz();
};

// ============================================================================
// 2. FUNCIÓN PRINCIPAL: CONTROLADOR REACTIVO DE LA PIZARRA Y EL PANEL
// ============================================================================
function actualizarInterfaz() {
    // Sincronización oficial con los estados de la Matriz de Flujo NEXUS de la AIS
    document.getElementById('col-backlog').innerHTML = '<h3>Idea Creativa</h3>';
    document.getElementById('col-diseno').innerHTML = '<h3>En Diseño</h3>';
    document.getElementById('col-validacion').innerHTML = '<h3>Validación</h3>';
    document.getElementById('col-finalizado').innerHTML = '<h3>Finalizado</h3>';

    // Inicializar contadores acumuladores para el resumen analítico
    let contadores = { backlog: 0, diseno: 0, validacion: 0, finalizado: 0 };

    // Iteración de tareas y construcción dinámica de interfaces de usuario (UI)
    tareas.forEach(tarea => {
        if (contadores[tarea.columna] !== undefined) {
            contadores[tarea.columna]++;
        }

        // NUEVO: La etiqueta de fecha acompaña a la tarea en CUALQUIER columna si posee el dato
        let etiquetaFechaHTML = "";
        if (tarea.fechaFinalizacion) {
            const partes = tarea.fechaFinalizacion.split('-');
            const fechaFormateada = `${partes[2]}/${partes[1]}/${partes[0]}`;
            etiquetaFechaHTML = `<span class="etiqueta-fecha">📅 Crono: ${fechaFormateada}</span>`;
        }

        // El id único de la tarea se inyecta en el HTML para mantener la trazabilidad del objeto en movimiento
        const tarjetaHTML = `
            <div class="tarjeta-tarea" id="${tarea.id}" draggable="true" ondragstart="arrastrarTarjeta(event)" onclick="verDetalle('${tarea.id}')">
                <button class="btn-eliminar-tarea" onclick="event.stopPropagation(); eliminarTarea('${tarea.id}')" title="Eliminar actividad de la órbita">🗑️</button>
                <h4>${tarea.titulo}</h4>
                <span class="etiqueta ${tarea.prioridad}">Prioridad ${tarea.prioridad.toUpperCase()}</span>
                ${etiquetaFechaHTML}
            </div>
        `;

        // Inyección dinámica en el contenedor correspondiente de la matriz
        const columnaContenedora = document.getElementById(`col-${tarea.columna}`);
        if (columnaContenedora) {
            columnaContenedora.innerHTML += tarjetaHTML;
        }
    });

    // Reflejar de manera reactiva en los indicadores del Panel de Control General
    if (document.getElementById('contador-captura')) {
        document.getElementById('contador-captura').innerText = contadores.backlog;
    }
    if (document.getElementById('contador-ejecucion')) {
        document.getElementById('contador-ejecucion').innerText = contadores.diseno + contadores.validacion;
    }
    if (document.getElementById('contador-cierre')) {
        document.getElementById('contador-cierre').innerText = contadores.finalizado;
    }
}

// ============================================================================
// 3. FUNCIÓN DE CAPTURA: CREACIÓN DE NUEVAS ACTIVIDADES OPERATIVAS
// ============================================================================
function crearNuevaTarea() {
    const titulo = document.getElementById('input-titulo').value;
    const desc = document.getElementById('input-desc').value;
    const prioridad = document.getElementById('input-prioridad').value;

    if (titulo.trim() === "" || desc.trim() === "") {
        alert("⚠️ Por favor, ingrese el título y la descripción analítica de la actividad.");
        return;
    }

    const nuevaTarea = {
        id: "t-" + Date.now(),
        titulo: titulo,
        desc: desc,
        prioridad: prioridad,
        columna: "backlog",
        fechaFinalizacion: "" 
    };

    tareas.push(nuevaTarea);

    document.getElementById('input-titulo').value = "";
    document.getElementById('input-desc').value = "";

    actualizarInterfaz();
}

// ============================================================================
// 4. CONTROL DE NAVEGACIÓN SOBERANA ENTRE VISTAS DEL SISTEMA
// ============================================================================
function cambiarPantalla(idPantalla, evento) {
    document.querySelectorAll('.vista-pantalla').forEach(seccion => {
        seccion.classList.add('oculta');
    });
    
    const pantallaDestino = document.getElementById(`pantalla-${idPantalla}`);
    if (pantallaDestino) {
        pantallaDestino.classList.remove('oculta');
    }
    
    document.querySelectorAll('.btn-menu').forEach(boton => {
        boton.classList.remove('activo');
    });
    
    if (evento && evento.currentTarget) {
        evento.currentTarget.classList.add('activo');
    }
}

// ============================================================================
// 5. PROTOCOLO DE ARRASTRE Y SOLTADO (LA INFORMACIÓN SE MUEVE ÍNTEGRA)
// ============================================================================
function arrastrarTarjeta(evento) {
    evento.dataTransfer.setData("text/plain", evento.target.id);
}

function permitirSoltar(evento) {
    evento.preventDefault();
}

function soltarTarjeta(evento, nombreColumnaDestino) {
    evento.preventDefault();
    const tarjetaIdReal = evento.dataTransfer.getData("text/plain");

    const tareaEncontrada = tareas.find(t => t.id === tarjetaIdReal);
    if (tareaEncontrada) {
        tareaEncontrada.columna = nombreColumnaDestino;
        
        // Estampado automático inicial solo si entra a la columna de "finalizado" y no tenía fecha previa
        if (nombreColumnaDestino === "finalizado" && !tareaEncontrada.fechaFinalizacion) {
            const hoy = new Date();
            const yyyy = hoy.getFullYear();
            const mm = String(hoy.getMonth() + 1).padStart(2, '0');
            const dd = String(hoy.getDate()).padStart(2, '0');
            tareaEncontrada.fechaFinalizacion = `${yyyy}-${mm}-${dd}`;
        }
        
        actualizarInterfaz();
    }
}

// ============================================================================
// 6. PANEL LATERAL: AUDITORÍA Y EDICIÓN CRONOLÓGICA VINCULADA
// ============================================================================
function verDetalle(idTarea) {
    // CORRECCIÓN SOBERANA: Buscamos por ID único para evitar colisiones de texto
    const tarea = tareas.find(t => t.id === idTarea);
    
    if (tarea) {
        document.getElementById('detalle-id').value = tarea.id;
        document.getElementById('detalle-titulo').value = tarea.titulo;
        document.getElementById('detalle-descripcion').value = tarea.desc;
        document.getElementById('detalle-prioridad').value = tarea.prioridad;
        document.getElementById('detalle-fecha').value = tarea.fechaFinalizacion || "";
        
        const panel = document.getElementById('panel-lateral');
        if (panel) {
            panel.className = "panel-lateral-oculto panel-lateral-activo";
        }
    }
}

function guardarCambiosTarea() {
    const idTarea = document.getElementById('detalle-id').value;
    const nuevoTitulo = document.getElementById('detalle-titulo').value;
    const nuevaDesc = document.getElementById('detalle-descripcion').value;
    const nuevaPrioridad = document.getElementById('detalle-prioridad').value;
    const nuevaFecha = document.getElementById('detalle-fecha').value; 

    if (nuevoTitulo.trim() === "" || nuevaDesc.trim() === "") {
        alert("⚠️ Error de consistencia: El título y la descripción técnica no pueden estar vacíos.");
        return;
    }

    const tareaIndex = tareas.findIndex(t => t.id === idTarea);

    if (tareaIndex !== -1) {
        // Sincronización absoluta de los metadatos dentro del objeto en memoria
        tareas[tareaIndex].titulo = nuevoTitulo;
        tareas[tareaIndex].desc = nuevaDesc;
        tareas[tareaIndex].prioridad = nuevaPrioridad;
        tareas[tareaIndex].fechaFinalizacion = nuevaFecha; // Modificación consolidada

        // Refresco de renderizado: al reconstruir la UI, la fecha se moverá con la tarjeta
        actualizarInterfaz();
        cerrarDetalle();
    }
}

function cerrarDetalle() {
    const panel = document.getElementById('panel-lateral');
    if (panel) {
        panel.className = "panel-lateral-oculto";
    }
}

// ============================================================================
// 7. DEPURACIÓN DE LA ÓRBITA: ELIMINACIÓN DE ACTIVIDADES DE LA MEMORIA
// ============================================================================
function eliminarTarea(idTarjeta) {
    tareas = tareas.filter(tarea => tarea.id !== idTarjeta);
    actualizarInterfaz();
}

// ============================================================================
// 8. CONTROLADOR DE CONTINGENCIA AUTÓNOMA (MODO RESILIENCIA DE RED)
// ============================================================================
let modoOnline = true;
function alternarModoRed() {
    const led = document.querySelector('.punto-led');
    const texto = document.getElementById('texto-red');
    modoOnline = !modoOnline;
    
    if (!modoOnline) {
        if (led) led.className = "punto-led amarillo";
        if (texto) texto.innerText = "[ 🟡 MODO: CRÍTICO OFFLINE (BASE LOCAL) ]";
        alert("⚠️ ALERTA ÓRBITA: Desconexión WAN detectada. La interfaz conmuta a modo búnker. Los datos quedan resguardados con persistencia autónoma local en el nodo de la empresa.");
    } else {
        if (led) led.className = "punto-led verde";
        if (texto) texto.innerText = "[ 🟢 MODO: NODO LOCAL ACTIVO ]";
        alert("🔄 Sincronización exitosa de metadatos locales con la matriz del sistema distribuido.");
    }
}