import { db } from "./firebase-config.js";
import {
    collection,
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let programas = [];
let bloqueActual = null;
let siguienteBloque = null;
let isPlaying = false;
let fadeInterval = null;

// Elementos del DOM
const primaryAudio = document.getElementById('audio-player');
const secondaryAudio = new Audio(); // Reproductor auxiliar para el fundido cruzado
let activePlayer = primaryAudio;
let inactivePlayer = secondaryAudio;

const btnToggle = document.getElementById('btn-radio-toggle');
const btnLabel = document.getElementById('radio-btn-label');
const currentTitle = document.getElementById('radio-current-title');
const currentDesc = document.getElementById('radio-current-desc');
const nextInfo = document.getElementById('radio-next-info');
const scheduleContainer = document.getElementById('radio-schedule-list');
const relojActual = document.getElementById('reloj-actual');

// Cargar la grilla desde Firestore
async function cargarGrilla() {
    try {
        const q = query(collection(db, "radio"), orderBy("hora", "asc"));
        const snapshot = await getDocs(q);
        programas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        actualizarSintonizador();
        renderGrilla();
    } catch (error) {
        console.error("Error al cargar la radio:", error);
        currentTitle.textContent = "Sin programación cargada";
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

                // Baja el volumen del audio saliente y sube el del entrante
                activePlayer.volume = Math.max(0, 1 - progreso);
                inactivePlayer.volume = Math.min(1, progreso);

                if (pasoActual >= pasos) {
                    clearInterval(fadeInterval);
                    fadeInterval = null;

                    activePlayer.pause();
                    activePlayer.volume = 1;

                    // Intercambiar roles de reproductores
                    const temp = activePlayer;
                    activePlayer = inactivePlayer;
                    inactivePlayer = temp;
                }
            }, tiempoPorPaso);
        }).catch(err => console.error("Error en transición de audio:", err));
    };
}

// Actualizar textos, grilla y disparar transiciones
function actualizarSintonizador() {
    const ahora = new Date();
    if (relojActual) {
        relojActual.textContent = ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' hs';
    }

    const res = calcularBloques();
    if (!res.activo) return;

    const cambioDePrograma = !bloqueActual || bloqueActual.id !== res.activo.id;
    bloqueActual = res.activo;
    siguienteBloque = res.siguiente;

    currentTitle.textContent = bloqueActual.titulo;
    currentDesc.textContent = bloqueActual.descripcion || `Programa al aire • ${bloqueActual.tipo.toUpperCase()}`;

    if (siguienteBloque) {
        nextInfo.textContent = `A continuación: ${siguienteBloque.titulo} (${siguienteBloque.hora} hs)`;
    }

    // Si cambió el bloque mientras la radio estaba sonando, aplica el Crossfade
    if (cambioDePrograma && isPlaying && bloqueActual.audioUrl) {
        ejecutarCrossfade(bloqueActual.audioUrl, bloqueActual.hora);
    }
}

// Reproducción inicial al presionar Play
function iniciarReproduccion() {
    if (!bloqueActual || !bloqueActual.audioUrl) return;

    activePlayer.src = bloqueActual.audioUrl;
    activePlayer.volume = 1;

    activePlayer.onloadedmetadata = () => {
        const offset = calcularOffsetEnVivo(bloqueActual.hora, activePlayer.duration);
        activePlayer.currentTime = offset;
        activePlayer.play().then(() => {
            isPlaying = true;
            btnToggle.textContent = "⏸";
            btnLabel.textContent = "Pausar";
        }).catch(err => console.error("Error al iniciar audio:", err));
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
    btnToggle.textContent = "▶";
    btnLabel.textContent = "Escuchar en Vivo";
}

// Renderizar la grilla en el DOM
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
                    <span class="px-2.5 py-1 rounded-lg font-mono text-xs shrink-0 ${badgeBg}">${p.hora} hs</span>
                    <div class="min-w-0">
                        <h4 class="text-gray-900 truncate text-sm sm:text-base">${p.titulo}</h4>
                        <p class="text-xs text-gray-500 truncate">${p.descripcion || p.tipo.toUpperCase()}</p>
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
        alert("El bloque actual no tiene un audio asignado.");
        return;
    }

    if (isPlaying) {
        pausarReproduccion();
    } else {
        iniciarReproduccion();
    }
});

// Resincronización al finalizar un audio
[primaryAudio, secondaryAudio].forEach(player => {
    player.addEventListener('ended', () => {
        if (isPlaying) {
            actualizarSintonizador();
            iniciarReproduccion();
        }
    });
});

// Inicialización periódica
document.addEventListener('DOMContentLoaded', () => {
    cargarGrilla();
    setInterval(() => {
        actualizarSintonizador();
        renderGrilla();
    }, 1000); // Chequea cada segundo para sincronización exacta
});