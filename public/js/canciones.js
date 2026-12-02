import { db } from "./firebase-config.js";
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Calcula la fecha del próximo domingo (o del domingo actual si hoy es domingo)
function obtenerInfoDomingo() {
    const hoy = new Date();
    const diaSemana = hoy.getDay(); // 0 = Domingo
    const diasParaDomingo = diaSemana === 0 ? 0 : 7 - diaSemana;
    const fechaDomingo = new Date(hoy);
    fechaDomingo.setDate(hoy.getDate() + diasParaDomingo);

    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const dia = fechaDomingo.getDate();
    const mes = meses[fechaDomingo.getMonth()];

    return {
        esHoy: diaSemana === 0,
        textoCompleto: `Domingo ${dia} de ${mes}`
    };
}

function actualizarFechaDomingoUI() {
    const info = obtenerInfoDomingo();
    const badge = document.getElementById('badge-domingo');
    const fechaEl = document.getElementById('fecha-domingo');

    if (badge) {
        badge.textContent = info.esHoy ? "Hoy Domingo" : "Próximo Domingo";
    }
    if (fechaEl) {
        fechaEl.textContent = info.textoCompleto;
    }
}

// Renderizar skeleton loader en la lista mientras carga Firestore
function renderizarSkeletonCanciones(container) {
    if (!container) return;
    container.innerHTML = `
        <div class="animate-pulse flex flex-col gap-3 w-full">
            <div class="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                <div class="flex items-center gap-3 flex-1">
                    <div class="w-10 h-10 rounded-full bg-gray-200 shrink-0"></div>
                    <div class="space-y-2 flex-1">
                        <div class="w-48 h-4 bg-gray-200 rounded"></div>
                        <div class="w-32 h-3 bg-gray-100 rounded"></div>
                    </div>
                </div>
            </div>
            <div class="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                <div class="flex items-center gap-3 flex-1">
                    <div class="w-10 h-10 rounded-full bg-gray-200 shrink-0"></div>
                    <div class="space-y-2 flex-1">
                        <div class="w-40 h-4 bg-gray-200 rounded"></div>
                        <div class="w-24 h-3 bg-gray-100 rounded"></div>
                    </div>
                </div>
            </div>
            <div class="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                <div class="flex items-center gap-3 flex-1">
                    <div class="w-10 h-10 rounded-full bg-gray-200 shrink-0"></div>
                    <div class="space-y-2 flex-1">
                        <div class="w-52 h-4 bg-gray-200 rounded"></div>
                        <div class="w-36 h-3 bg-gray-100 rounded"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function cargarCancionesPublicas() {
    const listaContainer = document.getElementById('lista-canciones');
    const seccionDomingo = document.getElementById('seccion-domingo');
    if (!listaContainer) return;

    actualizarFechaDomingoUI();
    renderizarSkeletonCanciones(listaContainer);

    try {
        const q = query(collection(db, "canciones"), orderBy("orden", "asc"));
        const snapshot = await getDocs(q);
        const canciones = snapshot.docs.map(doc => doc.data());

        if (canciones.length > 0) {
            if (seccionDomingo) seccionDomingo.style.display = 'block';
            listaContainer.innerHTML = canciones.map((tema, index) => `
                <div class="bg-white border border-gray-200 rounded-xl overflow-hidden w-full flex flex-col shadow-sm">
                    <div class="p-4 flex items-center justify-between cursor-pointer bg-gray-50 hover:bg-white transition-colors relative z-10 select-none song-accordion-summary" data-target="video-${index}">
                        <div class="flex items-center gap-3 overflow-hidden mr-2">
                            <div class="bg-red-100 p-2 rounded-full text-red-800 shrink-0">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>
                            </div>
                            <div class="min-w-0">
                                <h4 class="font-bold text-gray-900 truncate text-sm md:text-base">${escapeHtml(tema.titulo)}</h4>
                                <p class="text-xs text-gray-500 truncate">${escapeHtml(tema.artista)}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <span class="hidden sm:block text-xs font-bold text-red-700 uppercase tracking-wider">Escuchar</span>
                            <div class="accordion-arrow text-gray-400 transition-transform duration-300">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                            </div>
                        </div>
                    </div>
                    <div id="video-${index}" class="accordion-content bg-black" data-link="${escapeHtml(tema.link)}"></div>
                </div>
            `).join('');
        } else {
            if (seccionDomingo) seccionDomingo.style.display = 'none';
            listaContainer.innerHTML = `<div class="text-center py-10 text-gray-500 text-sm">
                <p class="text-2xl mb-2">🎵</p>
                <p class="font-bold">No hay canciones cargadas para este domingo.</p>
                <p class="text-xs mt-1">Volvé pronto para la lista de alabanzas.</p>
            </div>`;
        }
    } catch (error) {
        console.error("Error al cargar canciones:", error);
        if (seccionDomingo) seccionDomingo.style.display = 'none';
        listaContainer.innerHTML = `<div class="text-center py-8 text-red-700 text-sm">
            <p class="font-bold">No se pudo cargar la lista de canciones.</p>
            <p class="text-xs mt-1">Reintentá más tarde.</p>
        </div>`;
    }
}

// Delegación de eventos limpia para reproducir y replegar videos
function toggleVideo(id, headerElement) {
    const contenedor = document.getElementById(id);
    if (!contenedor) return;
    const arrowContainer = headerElement.querySelector('.accordion-arrow');
    const link = contenedor.getAttribute('data-link');

    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = link ? link.match(regExp) : null;
    const videoId = (match && match[2].length === 11) ? match[2] : null;

    // Cierra los otros videos abiertos
    document.querySelectorAll('.accordion-content.open').forEach(openContenedor => {
        if (openContenedor.id !== id) {
            openContenedor.classList.remove('open');
            const otherHeader = openContenedor.previousElementSibling;
            if (otherHeader) {
                const otherArrow = otherHeader.querySelector('.accordion-arrow');
                if (otherArrow) otherArrow.classList.remove('rotated');
            }
            setTimeout(() => { if (!openContenedor.classList.contains('open')) openContenedor.innerHTML = ''; }, 400);
        }
    });

    if (contenedor.classList.contains('open')) {
        contenedor.classList.remove('open');
        if (arrowContainer) arrowContainer.classList.remove('rotated');
        setTimeout(() => { contenedor.innerHTML = ''; }, 400);
    } else {
        if (videoId) {
            contenedor.innerHTML = `
                <div class="aspect-video">
                    <iframe class="w-full h-full" src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>`;
            setTimeout(() => {
                contenedor.classList.add('open');
                if (arrowContainer) arrowContainer.classList.add('rotated');
            }, 10);
        } else {
            alert("Enlace de YouTube no válido");
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    cargarCancionesPublicas();

    const listaContainer = document.getElementById('lista-canciones');
    if (listaContainer) {
        listaContainer.addEventListener('click', (e) => {
            const summary = e.target.closest('.song-accordion-summary');
            if (!summary) return;
            const targetId = summary.getAttribute('data-target');
            toggleVideo(targetId, summary);
        });
    }
});
