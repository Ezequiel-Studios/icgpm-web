import { db } from "./firebase-config.js";
import {
    collection,
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let programas = [];

function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
let bloqueActual = null;
let siguienteBloque = null;
let isPlaying = false;
let fadeInterval = null;

// Control de volumen
let savedVolume = parseFloat(localStorage.getItem('radio_volume'));
let userVolume = isNaN(savedVolume) ? 1 : Math.max(0, Math.min(1, savedVolume));
let prevVolumeBeforeMute = userVolume > 0 ? userVolume : 1;

// Elementos del DOM
const primaryAudio = document.getElementById('audio-player');
const secondaryAudio = new Audio(); // Reproductor auxiliar para el fundido cruzado
let activePlayer = primaryAudio;
let inactivePlayer = secondaryAudio;

// Inicializar volúmenes
if (primaryAudio) primaryAudio.volume = userVolume;
secondaryAudio.volume = userVolume;

const btnToggle = document.getElementById('btn-radio-toggle');
const btnLabel = document.getElementById('radio-btn-label');
const currentTitle = document.getElementById('radio-current-title');
const currentDesc = document.getElementById('radio-current-desc');
const nextInfo = document.getElementById('radio-next-info');
const scheduleContainer = document.getElementById('radio-schedule-list');
const relojActual = document.getElementById('reloj-actual');

const volumeSlider = document.getElementById('radio-volume');
const btnMute = document.getElementById('btn-volume-mute');
const iconVolHigh = document.getElementById('icon-vol-high');
const iconVolMute = document.getElementById('icon-vol-mute');

// Sincronizar UI de volumen
function actualizarUIVolumen() {
    if (volumeSlider) volumeSlider.value = userVolume;
    if (iconVolHigh && iconVolMute) {
        if (userVolume === 0) {
            iconVolHigh.classList.add('hidden');
            iconVolMute.classList.remove('hidden');
        } else {
            iconVolHigh.classList.remove('hidden');
            iconVolMute.classList.add('hidden');
        }
    }
}

function aplicarVolumen(nuevoVolumen) {
    userVolume = Math.max(0, Math.min(1, nuevoVolumen));
    localStorage.setItem('radio_volume', userVolume.toString());
    if (activePlayer && !fadeInterval) {
        activePlayer.volume = userVolume;
    }
    actualizarUIVolumen();
}

// Cargar la grilla desde Firestore
async function cargarGrilla() {
    if (scheduleContainer) {
        scheduleContainer.innerHTML = `<div class="animate-pulse space-y-3 p-4">
            <div class="h-12 bg-gray-200 rounded"></div>
            <div class="h-12 bg-gray-200 rounded"></div>
            <div class="h-12 bg-gray-200 rounded"></div>
        </div>`;
    }
    try {
        const q = query(collection(db, "radio"), orderBy("hora", "asc"));
        const snapshot = await getDocs(q);
        programas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        actualizarSintonizador();
        renderGrilla();
    } catch (error) {
        console.error("Error al cargar la radio:", error);
        if (currentTitle) currentTitle.textContent = "Sin programación cargada";
        if (scheduleContainer) {
            scheduleContainer.innerHTML = `<div class="p-8 text-center text-red-600 text-sm">No se pudo cargar la programación.</div>`;
        }
    }
}

// Determinar el bloque actual y el siguiente según el reloj
function calcularBloques() {
    if (programas.length === 0) return { activo: null, siguiente: null };

    const ahora = new Date();
    const horaActual = ahora.toTimeString().slice(0, 5); // "HH:MM"

    let activo = null;
    let siguiente = null;

    for (let i = 0; i < programas.length; i++) {
        if (programas[i].hora <= horaActual) {
            activo = programas[i];
            siguiente = programas[(i + 1) % programas.length];
        }
    }

    if (!activo) {
        activo = programas[programas.length - 1];
        siguiente = programas[0];
    }

    return { activo, siguiente };
}

// Calcular la posición exacta en segundos dentro del audio
function calcularOffsetEnVivo(horaStr, duracionAudio) {
    if (!duracionAudio || isNaN(duracionAudio) || duracionAudio <= 0) return 0;

    const ahora = new Date();
    const [horas, minutos] = horaStr.split(':').map(Number);
    const inicio = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), horas, minutos, 0);

    let segundosTranscurridos = Math.floor((ahora - inicio) / 1000);
    if (segundosTranscurridos < 0) {
        segundosTranscurridos += 24 * 3600;
    }

    return segundosTranscurridos % duracionAudio;
}

// Transición suave (Crossfade) entre audios
function ejecutarCrossfade(nuevaUrl, horaInicio, duracionFadeMs = 2500) {
    if (fadeInterval) clearInterval(fadeInterval);

    inactivePlayer.src = nuevaUrl;
    inactivePlayer.volume = 0;

    // Si el audio nuevo falla, seguir sonando el bloque actual (no mostrar
    // error: el usuario todavía está escuchando).
    inactivePlayer.onerror = () => {
        console.warn("No se pudo cargar el audio del nuevo bloque:", nuevaUrl);
    };

    inactivePlayer.onloadedmetadata = () => {
        const offset = calcularOffsetEnVivo(horaInicio, inactivePlayer.duration);
        inactivePlayer.currentTime = offset;

        inactivePlayer.play().then(() => {
            const pasos = 25;
            const tiempoPorPaso = duracionFadeMs / pasos;
            let pasoActual = 0;

            fadeInterval = setInterval(() => {
                pasoActual++;
                const progreso = pasoActual / pasos;

                // Modula el volumen proporcional al volumen elegido por el usuario
                activePlayer.volume = Math.max(0, userVolume * (1 - progreso));
                inactivePlayer.volume = Math.min(userVolume, userVolume * progreso);

                if (pasoActual >= pasos) {
                    clearInterval(fadeInterval);
                    fadeInterval = null;

                    activePlayer.pause();
                    activePlayer.volume = userVolume;

                    // Intercambiar roles de reproductores
                    const temp = activePlayer;
                    activePlayer = inactivePlayer;
                    inactivePlayer = temp;
                }
            }, tiempoPorPaso);
        }).catch(err => console.error("Error en transición de audio:", err));
    };
}

// Actualizar textos, grilla y disparar transiciones sólo cuando cambia el programa
function actualizarSintonizador() {
    const res = calcularBloques();
    if (!res.activo) return;

    const cambioDePrograma = !bloqueActual || bloqueActual.id !== res.activo.id;
    bloqueActual = res.activo;
    siguienteBloque = res.siguiente;

    if (currentTitle) currentTitle.textContent = bloqueActual.titulo;
    if (currentDesc) currentDesc.textContent = bloqueActual.descripcion || `Programa al aire • ${bloqueActual.tipo.toUpperCase()}`;

    if (siguienteBloque && nextInfo) {
        nextInfo.textContent = `A continuación: ${siguienteBloque.titulo} (${siguienteBloque.hora} hs)`;
    }

    if (cambioDePrograma) {
        renderGrilla();
        // Si cambió el bloque mientras la radio estaba sonando, aplica el Crossfade
        if (isPlaying && bloqueActual.audioUrl) {
            ejecutarCrossfade(bloqueActual.audioUrl, bloqueActual.hora);
        }
    }
}

// Actualizar solo el reloj en tiempo real
function actualizarReloj() {
    if (relojActual) {
        const ahora = new Date();
        relojActual.textContent = ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' hs';
    }
}

// Mostrar error de conexión con botón Reintentar (antes quedaba en
// "Cargando transmisión..." para siempre si el audio fallaba).
function mostrarErrorRadio() {
    const msg = document.getElementById('radio-msg');
    if (!msg) return;
    isPlaying = false;
    if (btnToggle) btnToggle.textContent = "▶";
    if (btnLabel) btnLabel.textContent = "Escuchar en Vivo";
    msg.innerHTML = 'No se pudo conectar a la radio. Probá de nuevo. <button type="button" id="btn-radio-reintentar" class="underline font-black ml-1">Reintentar</button>';
    msg.classList.remove('hidden');
    const btn = document.getElementById('btn-radio-reintentar');
    if (btn) btn.addEventListener('click', () => {
        msg.classList.add('hidden');
        msg.textContent = '';
        iniciarReproduccion();
    });
}

// Reproducción inicial al presionar Play
function iniciarReproduccion() {
    if (!bloqueActual || !bloqueActual.audioUrl) {
        if (currentDesc) currentDesc.textContent = "El programa actual no tiene audio asignado.";
        return;
    }

    const __msg = document.getElementById('radio-msg');
    if (__msg) { __msg.classList.add('hidden'); __msg.textContent = ''; }

    // Si el audio falla (404, red), onloadedmetadata nunca se dispara:
    // mostrar el error con reintento en vez de quedar en "Cargando...".
    activePlayer.onerror = () => {
        console.error("Error al cargar el audio de la radio:", bloqueActual.audioUrl);
        mostrarErrorRadio();
    };

    activePlayer.src = bloqueActual.audioUrl;
    activePlayer.volume = userVolume;

    activePlayer.onloadedmetadata = () => {
        const offset = calcularOffsetEnVivo(bloqueActual.hora, activePlayer.duration);
        activePlayer.currentTime = offset;
        activePlayer.play().then(() => {
            isPlaying = true;
            if (btnToggle) btnToggle.textContent = "⏸";
            if (btnLabel) btnLabel.textContent = "Pausar";
        }).catch(err => { console.error("Error al iniciar audio:", err); mostrarErrorRadio(); });
    };
}

// Detener reproducción
function pausarReproduccion() {
    if (fadeInterval) {
        clearInterval(fadeInterval);
        fadeInterval = null;
    }
    activePlayer.pause();
    inactivePlayer.pause();
    isPlaying = false;
    if (btnToggle) btnToggle.textContent = "▶";
    if (btnLabel) btnLabel.textContent = "Escuchar en Vivo";
}

// Renderizar la grilla en el DOM (solo cuando hay cambios de programas)
function renderGrilla() {
    if (!scheduleContainer) return;

    if (programas.length === 0) {
        scheduleContainer.innerHTML = `<div class="p-8 text-center text-gray-400 text-sm">No hay bloques programados.</div>`;
        return;
    }

    scheduleContainer.innerHTML = programas.map((p) => {
        const esActivo = bloqueActual && bloqueActual.id === p.id;
        const filaBg = esActivo ? 'bg-red-50 border-l-4 border-red-900 font-bold' : 'hover:bg-gray-50';
        const badgeBg = esActivo ? 'bg-red-900 text-white' : 'bg-gray-100 text-gray-700';

        return `
            <div class="p-4 flex items-center justify-between gap-4 transition ${filaBg}">
                <div class="flex items-center gap-3 sm:gap-4 min-w-0">
                    <span class="px-2.5 py-1 rounded-lg font-mono text-xs shrink-0 ${badgeBg}">${escapeHtml(p.hora)} hs</span>
                    <div class="min-w-0">
                        <h4 class="text-gray-900 truncate text-sm sm:text-base">${escapeHtml(p.titulo)}</h4>
                        <p class="text-xs text-gray-500 truncate">${escapeHtml(p.descripcion || p.tipo.toUpperCase())}</p>
                    </div>
                </div>
                ${esActivo ? '<span class="text-xs font-black text-red-900 px-2 py-1 bg-red-100 rounded-lg shrink-0 animate-pulse">AL AIRE</span>' : ''}
            </div>
        `;
    }).join('');
}

// Eventos de botones
btnToggle?.addEventListener('click', () => {
    if (!bloqueActual || !bloqueActual.audioUrl) {
        const __msg = document.getElementById('radio-msg');
        if (__msg) { __msg.textContent = "El bloque actual no tiene un audio asignado todavía."; __msg.classList.remove('hidden'); setTimeout(() => __msg.classList.add('hidden'), 4000); }
        return;
    }

    if (isPlaying) {
        pausarReproduccion();
    } else {
        iniciarReproduccion();
    }
});

// Eventos de control de volumen
volumeSlider?.addEventListener('input', (e) => {
    aplicarVolumen(parseFloat(e.target.value));
});

btnMute?.addEventListener('click', () => {
    if (userVolume > 0) {
        prevVolumeBeforeMute = userVolume;
        aplicarVolumen(0);
    } else {
        aplicarVolumen(prevVolumeBeforeMute || 1);
    }
});

// Resincronización al finalizar un audio
[primaryAudio, secondaryAudio].forEach(player => {
    if (!player) return;
    player.addEventListener('ended', () => {
        if (isPlaying) {
            actualizarSintonizador();
            iniciarReproduccion();
        }
    });
});

// Actualizar barra de progreso del audio en vivo
function actualizarProgresoRadio() {
    const fill = document.getElementById('radio-progress-fill');
    const player = activePlayer;
    if (!fill || !player || !player.duration) return;
    const percent = (player.currentTime / player.duration) * 100;
    fill.style.width = percent + '%';
}

[primaryAudio, secondaryAudio].forEach(p => {
    if (p) p.addEventListener('timeupdate', actualizarProgresoRadio);
});
document.addEventListener('DOMContentLoaded', () => {
    actualizarUIVolumen();
    actualizarReloj();
    cargarGrilla();

    // Actualiza el reloj cada 1 segundo (muy liviano)
    setInterval(actualizarReloj, 1000);

    // Chequea si corresponde cambiar de bloque cada 15 segundos (en vez de re-renderizar todo cada 1s)
    setInterval(actualizarSintonizador, 15000);
});

const __buf = document.getElementById('radio-buffering');[primaryAudio, secondaryAudio].forEach(a => { if (!a) return; a.addEventListener('waiting', () => { if (__buf) __buf.classList.remove('hidden'); }); a.addEventListener('playing', () => { if (__buf) __buf.classList.add('hidden'); }); a.addEventListener('canplay', () => { if (__buf) __buf.classList.add('hidden'); }); });
