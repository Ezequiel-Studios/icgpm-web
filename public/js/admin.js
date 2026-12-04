/**
 * Controlador de Administración - ICGPM
 * Manejo de UI, modales con animación, toasts y datos en memoria.
 */

// ==========================================
//   CONEXIÓN A FIRESTORE Y ESTADO GLOBAL
// ==========================================
import { db, auth, storage } from "./firebase-config.js";
import {
    collection,
    doc,
    getDoc,
    setDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

let canciones = [];
let series = [];

let programasRadio = [];

async function cargarRadio() {
    try {
        const q = query(collection(db, "radio"), orderBy("hora", "asc"));
        const snapshot = await getDocs(q);
        programasRadio = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderAdminRadio();
    } catch (error) {
        console.error("Error al cargar radio:", error);
        mostrarToast("Error al cargar programación de radio", "alerta");
    }
}

// Funciones para leer datos de la nube
async function cargarCanciones() {
    try {
        const q = query(collection(db, "canciones"), orderBy("orden", "asc"));
        const snapshot = await getDocs(q);
        canciones = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderAdminCanciones();
    } catch (error) {
        console.error("Error al cargar canciones:", error);
        mostrarToast("Error al cargar canciones de la base de datos", "alerta");
    }
}

async function cargarSeries() {
    try {
        const snapshot = await getDocs(collection(db, "series"));
        series = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderAdminSeries();
    } catch (error) {
        console.error("Error al cargar series:", error);
    }
}

// ==========================================
//   VERSÍCULO DE LA SEMANA (config/sitio)
// ==========================================
const VERSICULO_DEFECTO = {
    texto: "Jehová es mi fortaleza y mi cántico, y ha sido mi salvación. Éste es mi Dios, y lo alabaré; Dios de mi padre, y lo enalteceré.",
    cita: "Éxodo 15:2",
};

async function cargarVersiculo() {
    const inputTexto = document.getElementById('versiculo-texto');
    const inputCita = document.getElementById('versiculo-cita');
    if (!inputTexto || !inputCita) return;
    try {
        const snap = await getDoc(doc(db, "config", "sitio"));
        const config = snap.exists() ? snap.data() : {};
        inputTexto.value = (typeof config.versiculoTexto === "string" && config.versiculoTexto.trim() !== "")
            ? config.versiculoTexto.trim() : VERSICULO_DEFECTO.texto;
        const citaGuardada = (typeof config.versiculoCita === "string" && config.versiculoCita.trim() !== "")
            ? config.versiculoCita.trim() : VERSICULO_DEFECTO.cita;
        inputCita.value = citaGuardada.replace(/^—\s*/, "");
    } catch (error) {
        console.error("Error al cargar versículo:", error);
        inputTexto.value = VERSICULO_DEFECTO.texto;
        inputCita.value = VERSICULO_DEFECTO.cita;
    }
}

async function guardarVersiculo(event) {
    event.preventDefault();
    const texto = document.getElementById('versiculo-texto').value.trim();
    const cita = document.getElementById('versiculo-cita').value.trim().replace(/^—\s*/, "");
    if (!texto || !cita) {
        mostrarToast("Completá el texto y la cita del versículo", "alerta");
        return;
    }
    try {
        await setDoc(doc(db, "config", "sitio"), { versiculoTexto: texto, versiculoCita: "— " + cita }, { merge: true });
        mostrarToast("Versículo guardado");
    } catch (error) {
        console.error("Error al guardar versículo:", error);
        mostrarToast("No se pudo guardar el versículo", "alerta");
    }
}

let accionAEjecutar = null;
let dragSrcIndex = null;

// Escapa HTML para evitar XSS al renderizar datos de Firestore
function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ==========================================
//   NOTIFICACIONES (TOASTS)
// ==========================================
function mostrarToast(mensaje, tipo = 'exito') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const colorClass = tipo === 'exito' ? 'bg-gray-900 text-white border-green-500' : 'bg-red-900 text-white border-red-400';
    const icono = tipo === 'exito' ? '✓' : '⚠️';

    toast.className = `toast-item flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl border-l-4 text-sm font-bold ${colorClass}`;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = `<span>${icono}</span><span>${mensaje}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
//   PESTAÑAS DE NAVEGACIÓN
// ==========================================
function cambiarPestaña(pestaña) {
    const secCanciones = document.getElementById('seccion-canciones');
    const secSeries = document.getElementById('seccion-series');
    const secRadio = document.getElementById('seccion-radio');
    const secVersiculo = document.getElementById('seccion-versiculo');
    const btnCanciones = document.getElementById('tab-btn-canciones');
    const btnSeries = document.getElementById('tab-btn-series');
    const btnRadio = document.getElementById('tab-btn-radio');
    const btnVersiculo = document.getElementById('tab-btn-versiculo');

    const activo = "py-3 px-4 sm:px-6 shrink-0 font-bold text-red-900 border-b-2 border-red-900 text-sm sm:text-base focus:outline-none transition-colors";
    const inactivo = "py-3 px-4 sm:px-6 shrink-0 font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent text-sm sm:text-base focus:outline-none transition-colors";

    secCanciones.classList.toggle('hidden', pestaña !== 'canciones');
    secSeries.classList.toggle('hidden', pestaña !== 'series');
    secRadio.classList.toggle('hidden', pestaña !== 'radio');
    secVersiculo.classList.toggle('hidden', pestaña !== 'versiculo');

    btnCanciones.className = pestaña === 'canciones' ? activo : inactivo;
    btnSeries.className = pestaña === 'series' ? activo : inactivo;
    btnRadio.className = pestaña === 'radio' ? activo : inactivo;
    btnVersiculo.className = pestaña === 'versiculo' ? activo : inactivo;
}

// ==========================================
//   MODALES CON ANIMACIÓN (Apertura y Cierre)
// ==========================================
function abrirModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    const box = modal.querySelector('.modal-box');

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (box) {
        box.classList.remove('modal-anim-exit');
        box.classList.add('modal-anim-enter');
    }
}

function cerrarModales() {
    document.querySelectorAll('#modal-cancion, #modal-serie, #modal-predica, #modal-radio, #modal-confirmar').forEach(modal => {
        if (!modal.classList.contains('hidden')) {
            const box = modal.querySelector('.modal-box');
            if (box) {
                box.classList.remove('modal-anim-enter');
                box.classList.add('modal-anim-exit');
            }
            setTimeout(() => {
                modal.classList.remove('flex');
                modal.classList.add('hidden');
            }, 180);
        }
    });
}

function pedirConfirmacion(titulo, mensaje, callback, textoBoton = 'Eliminar') {
    document.getElementById('confirm-titulo').textContent = titulo;
    document.getElementById('confirm-mensaje').textContent = mensaje;
    const btnConfirm = document.getElementById('btn-ejecutar-eliminar');
    if (btnConfirm) btnConfirm.textContent = textoBoton;
    accionAEjecutar = callback;
    abrirModal('modal-confirmar');
}

// ==========================================
//   RENDERIZADO DE VISTAS
// ==========================================
function renderAdminCanciones() {
    const cont = document.getElementById('admin-lista-canciones');
    if (!cont) return;

    if (canciones.length === 0) {
        cont.innerHTML = `<div class="p-8 text-center text-gray-400 text-sm">No hay canciones cargadas. Tocá en "Agregar Canción".</div>`;
        return;
    }

    cont.innerHTML = canciones.map((c, i) => `
        <div class="song-card p-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition cursor-grab active:cursor-grabbing border-b border-gray-100" draggable="true" data-index="${i}">
            <div class="flex items-center gap-3 sm:gap-4 min-w-0">
                <span class="text-gray-300 hover:text-gray-600 text-sm cursor-grab select-none">☰</span>
                <span class="w-7 h-7 rounded-full bg-red-50 text-red-900 font-black text-xs flex items-center justify-center shrink-0">${i + 1}</span>
                <div class="min-w-0">
                    <h4 class="font-bold text-gray-900 truncate text-sm sm:text-base">${escapeHtml(c.titulo)}</h4>
                    <p class="text-xs text-gray-500 truncate">${escapeHtml(c.artista)}</p>
                </div>
            </div>
            <div class="flex items-center gap-1 sm:gap-2 shrink-0">
                <a href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer" class="text-gray-400 hover:text-red-700 p-2 text-xs font-bold hidden sm:inline">Link ↗</a>
                <button type="button" class="btn-editar-cancion text-gray-500 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-200 transition" data-index="${i}" title="Editar" aria-label="Editar canción ${escapeHtml(c.titulo)}">✏️</button>
                <button type="button" class="btn-borrar-cancion text-gray-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition" data-index="${i}" title="Eliminar" aria-label="Eliminar canción ${escapeHtml(c.titulo)}">🗑️</button>
            </div>
        </div>
    `).join('');
}

function renderAdminSeries() {
    const cont = document.getElementById('admin-lista-series');
    if (!cont) return;

    if (series.length === 0) {
        cont.innerHTML = `<div class="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-200 text-sm">No hay series creadas. Tocá en "Nueva Serie".</div>`;
        return;
    }

    cont.innerHTML = series.map((s, idx) => `
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-4 sm:p-5 bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div class="flex items-center gap-4 min-w-0 flex-1 cursor-pointer toggle-serie-accordion" data-index="${idx}">
                    <img src="${escapeHtml(s.portada || 'imagenes/logo.png')}" alt="Portada" class="w-16 h-12 object-cover rounded-lg border border-gray-300 shrink-0">
                    <div class="min-w-0 flex-1">
                        <h3 class="font-bold text-gray-900 text-base sm:text-lg truncate">${escapeHtml(s.titulo)}</h3>
                        <p class="text-xs text-gray-500">👤 ${escapeHtml(s.predicador)} • 📅 ${escapeHtml(s.año)} • <span class="font-bold text-red-900">${s.predicas.length} prédica(s)</span></p>
                    </div>
                    <span class="text-gray-400 text-xs font-bold px-2 py-1 bg-white border border-gray-200 rounded-lg shrink-0">
                        Ver audios ▼
                    </span>
                </div>
                <div class="flex items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-200">
                    <button type="button" class="btn-agregar-predica bg-white hover:bg-gray-100 text-red-900 border border-red-900/30 text-xs px-3 py-2 rounded-lg font-bold transition flex items-center gap-1" data-serie-id="${s.id}">
                        <span>+</span> Prédica
                    </button>
                    <button type="button" class="btn-editar-serie text-gray-500 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-200 transition" data-index="${idx}" title="Editar Serie" aria-label="Editar serie ${escapeHtml(s.titulo)}">✏️</button>
                    <button type="button" class="btn-borrar-serie text-gray-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition" data-index="${idx}" title="Eliminar Serie" aria-label="Eliminar serie ${escapeHtml(s.titulo)}">🗑️</button>
                </div>
            </div>

            <!-- Lista colapsada por defecto -->
            <div id="serie-content-${idx}" class="hidden p-2 sm:p-4 divide-y divide-gray-100 border-t border-gray-200 bg-white">
                ${s.predicas.length === 0
            ? `<p class="text-center py-4 text-xs text-gray-400">Esta serie aún no tiene prédicas cargadas.</p>`
            : s.predicas.map((p, pIdx) => `
                        <div class="py-2.5 px-3 flex justify-between items-center text-sm hover:bg-gray-50 rounded-lg transition">
                            <div class="min-w-0 mr-2">
                                <span class="font-bold text-gray-900 text-xs sm:text-sm">#${escapeHtml(p.numero)} ${escapeHtml(p.titulo)}</span>
                                <span class="text-gray-500 text-xs block sm:inline sm:ml-2">📖 ${escapeHtml(p.pasaje)} • 📅 ${escapeHtml(p.fecha)}</span>
                            </div>
                            <div class="flex items-center gap-1 shrink-0">
                                <button type="button" class="btn-editar-predica text-xs text-gray-500 hover:text-gray-900 font-bold px-2 py-1" data-serie-id="${s.id}" data-predica-index="${pIdx}" aria-label="Editar prédica ${escapeHtml(p.titulo)}">Editar</button>
                                <button type="button" class="btn-borrar-predica text-xs text-red-700 hover:text-red-900 font-bold px-2 py-1" data-serie-id="${s.id}" data-predica-index="${pIdx}" aria-label="Eliminar prédica ${escapeHtml(p.titulo)}">Borrar</button>
                            </div>
                        </div>
                    `).join('')}
            </div>
        </div>
    `).join('');
}

function renderAdminRadio() {
    const cont = document.getElementById('admin-lista-radio');
    if (!cont) return;

    if (programasRadio.length === 0) {
        cont.innerHTML = `<div class="p-8 text-center text-gray-400 text-sm">No hay programas cargados. Tocá en "Nuevo Bloque / Programa".</div>`;
        return;
    }

    cont.innerHTML = programasRadio.map((p, idx) => `
        <div class="p-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition border-b border-gray-100">
            <div class="flex items-center gap-3 sm:gap-4 min-w-0">
                <span class="px-2.5 py-1 rounded-lg bg-red-50 text-red-900 font-mono font-bold text-xs shrink-0">${p.hora} hs</span>
                <div class="min-w-0">
                    <h4 class="font-bold text-gray-900 truncate text-sm sm:text-base">${escapeHtml(p.titulo)}</h4>
                    <p class="text-xs text-gray-500 truncate">${escapeHtml(p.tipo.toUpperCase())} ${p.descripcion ? '• ' + escapeHtml(p.descripcion) : ''}</p>
                </div>
            </div>
            <div class="flex items-center gap-1 sm:gap-2 shrink-0">
                <button type="button" class="btn-editar-radio text-gray-500 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-200 transition" data-index="${idx}" title="Editar" aria-label="Editar bloque ${escapeHtml(p.titulo)}">✏️</button>
                <button type="button" class="btn-borrar-radio text-gray-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition" data-index="${idx}" title="Eliminar" aria-label="Eliminar bloque ${escapeHtml(p.titulo)}">🗑️</button>
            </div>
        </div>
    `).join('');
}

// ==========================================
//   EVENTOS Y CONTROLADORES
// ==========================================
function inicializarEventos() {
    // Iniciar Sesión
    document.getElementById('form-login')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const btnSubmit = document.getElementById('btn-submit-login');

        try {
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Verificando...";
            await signInWithEmailAndPassword(auth, email, password);
            mostrarToast("Sesión iniciada correctamente");
        } catch (error) {
            console.error(error);
            mostrarToast("Credenciales inválidas o error de acceso", "alerta");
        } finally {
            btnSubmit.disabled = false;
            btnSubmit.textContent = "Iniciar Sesión";
        }
    });

    // Cerrar Sesión con confirmación
    document.getElementById('btn-logout')?.addEventListener('click', () => {
        pedirConfirmacion(
            '¿Cerrar Sesión?',
            'Tendrás que volver a ingresar tus credenciales para administrar el sitio.',
            async () => {
                try {
                    await signOut(auth);
                    mostrarToast("Sesión cerrada");
                } catch (error) {
                    console.error(error);
                    mostrarToast("Error al cerrar sesión", "alerta");
                }
            },
            'Cerrar sesión'
        );
    });

    // Pestañas
    document.getElementById('tab-btn-canciones')?.addEventListener('click', () => cambiarPestaña('canciones'));
    document.getElementById('tab-btn-series')?.addEventListener('click', () => cambiarPestaña('series'));
    document.getElementById('tab-btn-versiculo')?.addEventListener('click', () => cambiarPestaña('versiculo'));

    // Versículo de la semana
    document.getElementById('form-versiculo')?.addEventListener('submit', guardarVersiculo);

    // Botones Abrir Modales
    document.getElementById('btn-nueva-cancion')?.addEventListener('click', () => {
        document.getElementById('modal-cancion-titulo').textContent = "Nueva Canción";
        document.getElementById('cancion-index').value = "-1";
        document.getElementById('form-cancion').reset();
        abrirModal('modal-cancion');
    });

    document.getElementById('btn-nueva-serie')?.addEventListener('click', () => {
        document.getElementById('modal-serie-titulo').textContent = "Nueva Serie";
        document.getElementById('serie-id').value = "";
        document.getElementById('form-serie').reset();
        document.getElementById('serie-preview-container')?.classList.add('hidden');
        abrirModal('modal-serie');
    });

    // Vista previa de portada
    document.getElementById('serie-portada')?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        const previewContainer = document.getElementById('serie-preview-container');
        const previewImg = document.getElementById('serie-preview-img');
        if (val && previewContainer && previewImg) {
            previewImg.src = val;
            previewContainer.classList.remove('hidden');
            previewImg.onerror = () => previewContainer.classList.add('hidden');
        } else if (previewContainer) {
            previewContainer.classList.add('hidden');
        }
    });

    // Cerrar modales (botones y Escape)
    document.querySelectorAll('.btn-cerrar-modal').forEach(btn => {
        btn.addEventListener('click', cerrarModales);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarModales();
    });

    // Guardar Canción en Firestore
    document.getElementById('form-cancion')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const idx = parseInt(document.getElementById('cancion-index').value);
        const data = {
            titulo: document.getElementById('cancion-titulo').value.trim(),
            artista: document.getElementById('cancion-artista').value.trim(),
            link: document.getElementById('cancion-link').value.trim()
        };

        const tituloInput = document.getElementById('cancion-titulo');
        if (!data.titulo) {
            if (tituloInput) {
                tituloInput.classList.add('border-red-500');
                tituloInput.setAttribute('aria-invalid', 'true');
            }
            mostrarToast('El título es obligatorio', 'alerta');
            return;
        }
        if (tituloInput) {
            tituloInput.classList.remove('border-red-500');
            tituloInput.removeAttribute('aria-invalid');
        }

        try {
            if (idx >= 0) {
                const songId = canciones[idx].id;
                await updateDoc(doc(db, "canciones", songId), data);
                mostrarToast('Canción actualizada');
            } else {
                data.orden = canciones.length;
                await addDoc(collection(db, "canciones"), data);
                mostrarToast('Canción agregada');
            }
            cerrarModales();
            await cargarCanciones();
        } catch (error) {
            console.error(error);
            mostrarToast('Error al guardar la canción', 'alerta');
        }
    });

    // Guardar Serie en Firestore y Portada en Storage
    document.getElementById('form-serie')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSubmit = e.target.querySelector('button[type="submit"]');
        const id = document.getElementById('serie-id').value;
        const archivoFoto = document.getElementById('serie-portada-file').files[0];
        let portadaUrl = document.getElementById('serie-portada').value.trim();

        try {
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Subiendo imagen...";

            // Si el usuario seleccionó una imagen nueva, se sube a Storage
            if (archivoFoto) {
                const storageRef = ref(storage, `portadas/${Date.now()}_${archivoFoto.name}`);
                const snapshot = await uploadBytes(storageRef, archivoFoto);
                portadaUrl = await getDownloadURL(snapshot.ref);
            }

            btnSubmit.textContent = "Guardando...";

            const data = {
                titulo: document.getElementById('serie-nombre').value.trim(),
                predicador: document.getElementById('serie-predicador').value.trim(),
                año: document.getElementById('serie-ano').value.trim(),
                portada: portadaUrl,
                playlistYoutube: document.getElementById('serie-youtube').value.trim()
            };

            if (id) {
                await updateDoc(doc(db, "series", id), data);
                mostrarToast('Serie actualizada');
            } else {
                data.predicas = [];
                await addDoc(collection(db, "series"), data);
                mostrarToast('Serie creada');
            }
            cerrarModales();
            await cargarSeries();
        } catch (error) {
            console.error(error);
            mostrarToast('Error al guardar la serie', 'alerta');
        } finally {
            btnSubmit.disabled = false;
            btnSubmit.textContent = "Guardar";
        }
    });

    // Guardar Prédica en Firestore y Audio en Storage
    document.getElementById('form-predica')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSubmit = e.target.querySelector('button[type="submit"]');
        const serieId = document.getElementById('predica-serie-id').value;
        const pIdx = parseInt(document.getElementById('predica-index').value);
        const archivoAudio = document.getElementById('predica-audio-file').files[0];
        let audioUrl = document.getElementById('predica-audio').value.trim();

        const s = series.find(item => item.id === serieId);
        if (!s) return;

        try {
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Subiendo audio...";

            // Si el usuario seleccionó un audio nuevo, se sube a Storage
            if (archivoAudio) {
                const storageRef = ref(storage, `audios/${Date.now()}_${archivoAudio.name}`);
                const snapshot = await uploadBytes(storageRef, archivoAudio);
                audioUrl = await getDownloadURL(snapshot.ref);
            }

            btnSubmit.textContent = "Guardando...";

            const data = {
                numero: parseInt(document.getElementById('predica-num').value),
                fecha: document.getElementById('predica-fecha').value.trim(),
                titulo: document.getElementById('predica-titulo-input').value.trim(),
                pasaje: document.getElementById('predica-pasaje').value.trim(),
                audioUrl: audioUrl
            };

            const predicasActualizadas = [...(s.predicas || [])];
            if (pIdx >= 0) {
                predicasActualizadas[pIdx] = data;
            } else {
                predicasActualizadas.push(data);
            }

            await updateDoc(doc(db, "series", serieId), { predicas: predicasActualizadas });
            mostrarToast(pIdx >= 0 ? 'Prédica actualizada' : 'Prédica agregada');
            cerrarModales();
            await cargarSeries();
        } catch (error) {
            console.error(error);
            mostrarToast('Error al guardar la prédica', 'alerta');
        } finally {
            btnSubmit.disabled = false;
            btnSubmit.textContent = "Guardar";
        }
    });

    // Clics en la lista de Canciones (Delegación)
    document.getElementById('admin-lista-canciones')?.addEventListener('click', (e) => {
        const btnMover = e.target.closest('.btn-mover-cancion');
        const btnEditar = e.target.closest('.btn-editar-cancion');
        const btnBorrar = e.target.closest('.btn-borrar-cancion');

        if (btnMover) {
            const idx = parseInt(btnMover.getAttribute('data-index'));
            const dir = parseInt(btnMover.getAttribute('data-dir'));
            const nuevoIdx = idx + dir;
            if (nuevoIdx >= 0 && nuevoIdx < canciones.length) {
                const temp = canciones[idx];
                canciones[idx] = canciones[nuevoIdx];
                canciones[nuevoIdx] = temp;
                renderAdminCanciones();
            }
        }

        if (btnEditar) {
            const idx = parseInt(btnEditar.getAttribute('data-index'));
            const c = canciones[idx];
            document.getElementById('modal-cancion-titulo').textContent = "Editar Canción";
            document.getElementById('cancion-index').value = idx;
            document.getElementById('cancion-titulo').value = c.titulo;
            document.getElementById('cancion-artista').value = c.artista;
            document.getElementById('cancion-link').value = c.link;
            abrirModal('modal-cancion');
        }

        if (btnBorrar) {
            const idx = parseInt(btnBorrar.getAttribute('data-index'));
            const cancion = canciones[idx];
            pedirConfirmacion(
                '¿Eliminar Canción?',
                `Estás a punto de quitar "${cancion.titulo}" de la lista del domingo.`,
                async () => {
                    try {
                        await deleteDoc(doc(db, "canciones", cancion.id));
                        await cargarCanciones();
                        mostrarToast(`"${cancion.titulo}" eliminada`, 'alerta');
                    } catch (error) {
                        mostrarToast('Error al eliminar', 'alerta');
                    }
                }
            );
        }
    });

    // Clics en la lista de Series (Delegación)
    document.getElementById('admin-lista-series')?.addEventListener('click', (e) => {
        const btnNuevaPredica = e.target.closest('.btn-agregar-predica');
        const btnEditarSerie = e.target.closest('.btn-editar-serie');
        const btnBorrarSerie = e.target.closest('.btn-borrar-serie');
        const btnEditarPredica = e.target.closest('.btn-editar-predica');
        const btnBorrarPredica = e.target.closest('.btn-borrar-predica');

        if (btnNuevaPredica) {
            const serieId = btnNuevaPredica.getAttribute('data-serie-id');
            const s = series.find(item => item.id === serieId);
            if (!s) return;
            document.getElementById('modal-predica-titulo').textContent = "Agregar Prédica";
            document.getElementById('modal-predica-subtitulo').textContent = s.titulo;
            document.getElementById('predica-serie-id').value = serieId;
            document.getElementById('predica-index').value = "-1";
            document.getElementById('form-predica').reset();
            document.getElementById('predica-num').value = s.predicas.length + 1;
            abrirModal('modal-predica');
        }

        if (btnEditarSerie) {
            const idx = parseInt(btnEditarSerie.getAttribute('data-index'));
            const s = series[idx];
            document.getElementById('modal-serie-titulo').textContent = "Editar Serie";
            document.getElementById('serie-id').value = s.id;
            document.getElementById('serie-nombre').value = s.titulo;
            document.getElementById('serie-predicador').value = s.predicador;
            document.getElementById('serie-ano').value = s.año;
            document.getElementById('serie-portada').value = s.portada;
            document.getElementById('serie-youtube').value = s.playlistYoutube;

            const previewContainer = document.getElementById('serie-preview-container');
            const previewImg = document.getElementById('serie-preview-img');
            if (s.portada && previewContainer && previewImg) {
                previewImg.src = s.portada;
                previewContainer.classList.remove('hidden');
            }

            abrirModal('modal-serie');
        }

        // Toggle del Acordeón al hacer clic en el encabezado de la serie
        const toggleAccordion = e.target.closest('.toggle-serie-accordion');
        if (toggleAccordion) {
            const idx = toggleAccordion.getAttribute('data-index');
            const content = document.getElementById(`serie-content-${idx}`);
            if (content) content.classList.toggle('hidden');
        }

        if (btnBorrarSerie) {
            const idx = parseInt(btnBorrarSerie.getAttribute('data-index'));
            const s = series[idx];
            pedirConfirmacion(
                '¿Eliminar Serie Completa?',
                `Se eliminará la serie "${s.titulo}" junto con todos sus audios.`,
                async () => {
                    try {
                        await deleteDoc(doc(db, "series", s.id));
                        await cargarSeries();
                        mostrarToast(`Serie "${s.titulo}" eliminada`, 'alerta');
                    } catch (error) {
                        mostrarToast('Error al eliminar serie', 'alerta');
                    }
                }
            );
        }

        if (btnEditarPredica) {
            const serieId = btnEditarPredica.getAttribute('data-serie-id');
            const pIdx = parseInt(btnEditarPredica.getAttribute('data-predica-index'));
            const s = series.find(item => item.id === serieId);
            if (!s) return;
            const p = s.predicas[pIdx];
            document.getElementById('modal-predica-titulo').textContent = "Editar Prédica";
            document.getElementById('modal-predica-subtitulo').textContent = s.titulo;
            document.getElementById('predica-serie-id').value = serieId;
            document.getElementById('predica-index').value = pIdx;
            document.getElementById('predica-num').value = p.numero;
            document.getElementById('predica-fecha').value = p.fecha;
            document.getElementById('predica-titulo-input').value = p.titulo;
            document.getElementById('predica-pasaje').value = p.pasaje;
            document.getElementById('predica-audio').value = p.audioUrl;
            abrirModal('modal-predica');
        }

        if (btnBorrarPredica) {
            const serieId = btnBorrarPredica.getAttribute('data-serie-id');
            const pIdx = parseInt(btnBorrarPredica.getAttribute('data-predica-index'));
            const s = series.find(item => item.id === serieId);
            if (s) {
                const nombre = s.predicas[pIdx].titulo;
                pedirConfirmacion(
                    '¿Eliminar Prédica?',
                    `¿Deseas eliminar "${nombre}" de esta serie?`,
                    async () => {
                        const nuevasPredicas = s.predicas.filter((_, i) => i !== pIdx);
                        try {
                            await updateDoc(doc(db, "series", serieId), { predicas: nuevasPredicas });
                            await cargarSeries();
                            mostrarToast(`Prédica "${nombre}" eliminada`, 'alerta');
                        } catch (error) {
                            mostrarToast('Error al eliminar prédica', 'alerta');
                        }
                    }
                );
            }
        }
    });

    // Confirmar eliminación
    document.getElementById('btn-ejecutar-eliminar')?.addEventListener('click', () => {
        if (typeof accionAEjecutar === 'function') {
            accionAEjecutar();
            accionAEjecutar = null;
        }
        cerrarModales();
    });

    // Carga de archivo de imagen
    document.getElementById('serie-portada-file')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            document.getElementById('serie-portada').value = url;
            const previewContainer = document.getElementById('serie-preview-container');
            const previewImg = document.getElementById('serie-preview-img');
            previewImg.src = url;
            previewContainer.classList.remove('hidden');
        }
    });

    // Carga de archivo de audio
    document.getElementById('predica-audio-file')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            mostrarToast(`Audio "${file.name}" seleccionado`);
        }
    });

    // Drag & Drop para canciones
    const listaCanciones = document.getElementById('admin-lista-canciones');
    listaCanciones?.addEventListener('dragstart', (e) => {
        const card = e.target.closest('.song-card');
        if (card) {
            dragSrcIndex = parseInt(card.getAttribute('data-index'));
            card.classList.add('opacity-40');
        }
    });

    listaCanciones?.addEventListener('dragover', (e) => {
        e.preventDefault();
        const card = e.target.closest('.song-card');
        if (card) card.classList.add('bg-red-50');
    });

    listaCanciones?.addEventListener('dragleave', (e) => {
        const card = e.target.closest('.song-card');
        if (card) card.classList.remove('bg-red-50');
    });

    listaCanciones?.addEventListener('drop', async (e) => {
        e.preventDefault();
        const card = e.target.closest('.song-card');
        if (card && dragSrcIndex !== null) {
            card.classList.remove('bg-red-50');
            const targetIndex = parseInt(card.getAttribute('data-index'));
            if (dragSrcIndex !== targetIndex) {
                const movedItem = canciones.splice(dragSrcIndex, 1)[0];
                canciones.splice(targetIndex, 0, movedItem);
                renderAdminCanciones();

                // Guardar nuevo orden en Firestore
                try {
                    const batch = writeBatch(db);
                    canciones.forEach((c, index) => {
                        batch.update(doc(db, "canciones", c.id), { orden: index });
                    });
                    await batch.commit();
                    mostrarToast('Orden guardado en la base de datos');
                } catch (error) {
                    console.error(error);
                }
            }
        }
    });

    listaCanciones?.addEventListener('dragend', (e) => {
        const card = e.target.closest('.song-card');
        if (card) card.classList.remove('opacity-40');
    });

    // Pestaña y Botón Nuevo Programa
    document.getElementById('tab-btn-radio')?.addEventListener('click', () => cambiarPestaña('radio'));

    document.getElementById('btn-nuevo-programa')?.addEventListener('click', () => {
        document.getElementById('modal-radio-titulo').textContent = "Nuevo Bloque de Radio";
        document.getElementById('radio-id').value = "";
        document.getElementById('form-radio').reset();
        document.getElementById('radio-audio-url').value = "";
        abrirModal('modal-radio');
    });

    // Guardar Programa en Firestore y Audio en Storage
    document.getElementById('form-radio')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSubmit = e.target.querySelector('button[type="submit"]');
        const id = document.getElementById('radio-id').value;
        const archivoAudio = document.getElementById('radio-audio-file').files[0];
        let audioUrl = document.getElementById('radio-audio-url').value.trim();

        try {
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Subiendo audio...";

            if (archivoAudio) {
                const storageRef = ref(storage, `radio/${Date.now()}_${archivoAudio.name}`);
                const snapshot = await uploadBytes(storageRef, archivoAudio);
                audioUrl = await getDownloadURL(snapshot.ref);
            }

            btnSubmit.textContent = "Guardando...";

            const data = {
                hora: document.getElementById('radio-hora').value.trim(),
                tipo: document.getElementById('radio-tipo').value,
                titulo: document.getElementById('radio-titulo').value.trim(),
                descripcion: document.getElementById('radio-descripcion').value.trim(),
                audioUrl: audioUrl
            };

            if (id) {
                await updateDoc(doc(db, "radio", id), data);
                mostrarToast('Bloque actualizado');
            } else {
                await addDoc(collection(db, "radio"), data);
                mostrarToast('Bloque creado');
            }
            cerrarModales();
            await cargarRadio();
        } catch (error) {
            console.error(error);
            mostrarToast('Error al guardar el bloque', 'alerta');
        } finally {
            btnSubmit.disabled = false;
            btnSubmit.textContent = "Guardar Bloque";
        }
    });

    // Delegación de clics para Editar y Borrar Radio
    document.getElementById('admin-lista-radio')?.addEventListener('click', (e) => {
        const btnEditar = e.target.closest('.btn-editar-radio');
        const btnBorrar = e.target.closest('.btn-borrar-radio');

        if (btnEditar) {
            const idx = parseInt(btnEditar.getAttribute('data-index'));
            const p = programasRadio[idx];
            document.getElementById('modal-radio-titulo').textContent = "Editar Bloque de Radio";
            document.getElementById('radio-id').value = p.id;
            document.getElementById('radio-hora').value = p.hora;
            document.getElementById('radio-tipo').value = p.tipo;
            document.getElementById('radio-titulo').value = p.titulo;
            document.getElementById('radio-descripcion').value = p.descripcion || '';
            document.getElementById('radio-audio-url').value = p.audioUrl || '';
            abrirModal('modal-radio');
        }

        if (btnBorrar) {
            const idx = parseInt(btnBorrar.getAttribute('data-index'));
            const p = programasRadio[idx];
            pedirConfirmacion(
                '¿Eliminar Bloque de Radio?',
                `Se eliminará el bloque "${p.titulo}" de las ${p.hora} hs.`,
                async () => {
                    try {
                        await deleteDoc(doc(db, "radio", p.id));
                        await cargarRadio();
                        mostrarToast(`Bloque "${p.titulo}" eliminado`, 'alerta');
                    } catch (error) {
                        mostrarToast('Error al eliminar', 'alerta');
                    }
                }
            );
        }
    });
}

// ==========================================
//   CONTROL DE ESTADO DE AUTENTICACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    inicializarEventos();

    const seccionLogin = document.getElementById('seccion-login');
    const dashboardContent = document.getElementById('dashboard-content');
    const btnLogout = document.getElementById('btn-logout');

    onAuthStateChanged(auth, (user) => {
        if (user) {
            // Usuario logueado: mostrar panel y cargar datos
            seccionLogin.classList.add('hidden');
            dashboardContent.classList.remove('hidden');
            btnLogout.classList.remove('hidden');
            cargarCanciones();
            cargarSeries();
            cargarRadio();
            cargarVersiculo();
        } else {
            // Usuario deslogueado: mostrar login
            seccionLogin.classList.remove('hidden');
            dashboardContent.classList.add('hidden');
            btnLogout.classList.add('hidden');
        }
    });
});
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('./sw.js').catch(() => { }); }
