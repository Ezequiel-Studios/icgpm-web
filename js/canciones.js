import { db } from "./firebase-config.js";
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

async function cargarCancionesPublicas() {
    const listaContainer = document.getElementById('lista-canciones');
    const seccionDomingo = document.getElementById('seccion-domingo');
    if (!listaContainer) return;

    try {
        const q = query(collection(db, "canciones"), orderBy("orden", "asc"));
        const snapshot = await getDocs(q);
        const canciones = snapshot.docs.map(doc => doc.data());

        if (canciones.length > 0) {
            if (seccionDomingo) seccionDomingo.style.display = 'block';
            listaContainer.innerHTML = canciones.map((tema, index) => `
                <div class="bg-white border border-gray-200 rounded-xl overflow-hidden w-full flex flex-col shadow-sm">
                    <div class="p-4 flex items-center justify-between cursor-pointer bg-gray-50 hover:bg-white transition-colors relative z-10 select-none accordion-summary" onclick="toggleVideo('video-${index}', this)">
                        <div class="flex items-center gap-3 overflow-hidden mr-2">
                            <div class="bg-red-100 p-2 rounded-full text-red-800 shrink-0">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>
                            </div>
                            <div class="min-w-0">
                                <h4 class="font-bold text-gray-900 truncate text-sm md:text-base">${tema.titulo}</h4>
                                <p class="text-xs text-gray-500 truncate">${tema.artista}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <span class="hidden sm:block text-xs font-bold text-red-700 uppercase tracking-wider">Escuchar</span>
                            <div class="accordion-arrow text-gray-400 transition-transform duration-300">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                            </div>
                        </div>
                    </div>
                    <div id="video-${index}" class="accordion-content bg-black" data-link="${tema.link}"></div>
                </div>
            `).join('');
        } else {
            if (seccionDomingo) seccionDomingo.style.display = 'none';
        }
    } catch (error) {
        console.error("Error al cargar canciones:", error);
        if (seccionDomingo) seccionDomingo.style.display = 'none';
    }
}

// Función global para desplegar y reproducir el video de YouTube
window.toggleVideo = function (id, headerElement) {
    const contenedor = document.getElementById(id);
    const arrowContainer = headerElement.querySelector('.accordion-arrow');
    const link = contenedor.getAttribute('data-link');

    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = link ? link.match(regExp) : null;
    const videoId = (match && match[2].length === 11) ? match[2] : null;

    document.querySelectorAll('.accordion-content.open').forEach(openContenedor => {
        if (openContenedor.id !== id) {
            openContenedor.classList.remove('open');
            const otherHeader = openContenedor.previousElementSibling;
            const otherArrow = otherHeader.querySelector('.accordion-arrow');
            if (otherArrow) otherArrow.classList.remove('rotated');
            setTimeout(() => { if (!openContenedor.classList.contains('open')) openContenedor.innerHTML = ''; }, 400);
        }
    });

    if (contenedor.classList.contains('open')) {
        contenedor.classList.remove('open');
        arrowContainer.classList.remove('rotated');
        setTimeout(() => { contenedor.innerHTML = ''; }, 400);
    } else {
        if (videoId) {
            contenedor.innerHTML = `
                <div class="aspect-video">
                    <iframe class="w-full h-full" src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>`;
            setTimeout(() => {
                contenedor.classList.add('open');
                arrowContainer.classList.add('rotated');
            }, 10);
        } else {
            alert("Enlace de YouTube no válido");
        }
    }
};

document.addEventListener('DOMContentLoaded', cargarCancionesPublicas);