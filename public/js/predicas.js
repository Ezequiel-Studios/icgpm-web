import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { initAudioPlayers } from "./audio-player.js";

function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Notificación flotante (Toast)
function mostrarToast(mensaje) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast-item flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl border-l-4 text-sm font-bold bg-gray-900 text-white border-green-500';
    toast.innerHTML = `<span>✓</span><span>${mensaje}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 300);
    }, 2800);
}

// Skeleton mientras cargan las series desde Firestore
function renderizarSkeletonSeries(contenedor) {
    if (!contenedor) return;
    contenedor.innerHTML = `
        <div class="space-y-6">
            <div class="animate-pulse bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="flex flex-col md:flex-row">
                    <div class="w-full md:w-64 aspect-video bg-gray-200 shrink-0"></div>
                    <div class="p-6 flex-1 flex flex-col justify-center space-y-3">
                        <div class="w-3/4 h-6 bg-gray-200 rounded-lg"></div>
                        <div class="flex gap-4">
                            <div class="w-32 h-4 bg-gray-100 rounded"></div>
                            <div class="w-20 h-4 bg-gray-100 rounded"></div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="animate-pulse bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="flex flex-col md:flex-row">
                    <div class="w-full md:w-64 aspect-video bg-gray-200 shrink-0"></div>
                    <div class="p-6 flex-1 flex flex-col justify-center space-y-3">
                        <div class="w-2/3 h-6 bg-gray-200 rounded-lg"></div>
                        <div class="flex gap-4">
                            <div class="w-28 h-4 bg-gray-100 rounded"></div>
                            <div class="w-20 h-4 bg-gray-100 rounded"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Cargar los audios de una serie solo cuando se abre (los <audio> nacen
// con preload="none" y data-src, sin src, para no pedir nada al cargar).
function cargarAudiosDeSerie(content) {
    if (!content) return;
    content.querySelectorAll('audio[data-src]').forEach(a => {
        if (!a.src) {
            a.src = a.dataset.src;
            a.preload = 'metadata';
            a.load();
        }
    });
}

// Tarjeta destacada con la última prédica (reproductor siempre visible)
function renderDestacada(serie, p) {
    return `
    <section class="bg-white rounded-2xl shadow-md border border-red-100 overflow-hidden" aria-label="Última prédica">
        <div class="bg-red-900 text-white px-5 py-3 flex items-center justify-between gap-3">
            <span class="text-xs font-black uppercase tracking-widest">✦ Última prédica</span>
            <span class="text-xs text-red-200">${escapeHtml(p.fecha || '')}</span>
        </div>
        <div class="p-5 md:p-6">
            <p class="text-xs font-bold text-red-900 uppercase tracking-wider">${escapeHtml(serie.titulo || '')}</p>
            <h3 class="text-xl md:text-2xl font-bold text-gray-900 leading-tight mt-1">${escapeHtml(p.titulo)}</h3>
            <p class="text-sm text-gray-500 mt-1">${escapeHtml(p.pasaje || '')}${serie.predicador ? ' · ' + escapeHtml(serie.predicador) : ''}</p>
            <div class="sermon-card mt-4" id="predica-destacada-${serie.id}-${p.numero}">
                <h4 class="sr-only">${escapeHtml(p.titulo)}</h4>
                <div class="custom-audio-player">
                    <audio data-src="${p.audioUrl}" class="hidden" preload="none"></audio>
                    <button class="audio-play-btn" aria-label="Reproducir">
                        <svg viewBox="0 0 24 24" class="play-icon"><path d="M8 5v14l11-7z" /></svg>
                        <svg viewBox="0 0 24 24" class="pause-icon hidden"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
                    </button>
                    <div class="audio-progress-container">
                        <div class="audio-progress-bar">
                            <div class="audio-progress-fill"><div class="progress-knob"></div></div>
                        </div>
                        <div class="audio-time">0:00 / 0:00</div>
                        <div class="audio-loading">Cargando...</div>
                    </div>
                </div>
                <div class="flex items-center gap-2 mt-3">
                    <button type="button" class="btn-compartir-predica p-2 rounded-lg text-gray-400 hover:text-red-900 hover:bg-red-50 transition flex items-center gap-1"
                         data-titulo="${escapeHtml(p.titulo)}" data-serie="${escapeHtml(serie.titulo || '')}" data-pasaje="${escapeHtml(p.pasaje || '')}" data-numero="${p.numero}" data-serieid="${serie.id}" title="Compartir prédica">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        <span class="text-xs font-bold">Compartir</span>
                    </button>
                    <button type="button" class="btn-ver-serie px-3 py-2 rounded-lg text-xs font-bold text-red-900 hover:bg-red-50 transition"
                        data-serieid="${serie.id}" data-numero="${p.numero}">
                        Ver en la serie ↓
                    </button>
                </div>
            </div>
        </div>
    </section>`;
}

async function cargarYRenderizarSeries() {
    const contenedor = document.getElementById('contenedor-series');
    if (!contenedor) return;

    renderizarSkeletonSeries(contenedor);

    try {
        const snapshot = await getDocs(collection(db, "series"));
        const seriesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Ordenar por la prédica más reciente (fecha), de más nueva a más antigua
        seriesData.sort((a, b) => {
            const fechaA = (a.predicas || []).reduce((m, p) => (p.fecha && p.fecha > m ? p.fecha : m), '');
            const fechaB = (b.predicas || []).reduce((m, p) => (p.fecha && p.fecha > m ? p.fecha : m), '');
            if (fechaA && fechaB) return fechaB.localeCompare(fechaA);
            return b.id.localeCompare(a.id);
        });

        if (seriesData.length === 0) {
            contenedor.innerHTML = `<div class="bg-white rounded-2xl p-10 text-center text-gray-400 border border-gray-200">Pronto subiremos nuevas series de prédicas.</div>`;
            return;
        }

        // Actualizar estadísticas en la cabecera
        const statEl = document.getElementById('stat-series-count');
        if (statEl) {
            const totalSermones = seriesData.reduce((acc, s) => acc + (s.predicas?.length || 0), 0);
            statEl.textContent = `${seriesData.length} Series • ${totalSermones} Prédicas disponibles`;
        }

        // Última prédica destacada (la más reciente de todas las series)
        const destacadaEl = document.getElementById('destacada');
        if (destacadaEl) {
            let latest = null;
            seriesData.forEach(s => {
                (s.predicas || []).forEach(p => {
                    if (!latest || (p.fecha || '') > (latest.p.fecha || '')) latest = { s, p };
                });
            });
            destacadaEl.innerHTML = latest ? renderDestacada(latest.s, latest.p) : '';
        }

        const PAGE_SIZE = 6;
        let visibleCount = PAGE_SIZE;

        function renderSeries() {
            const visibles = seriesData.slice(0, visibleCount);
            contenedor.innerHTML = visibles.map(serie => {
                const predicas = serie.predicas || [];
                const totalPredicas = predicas.length;
                const textoBadge = `${totalPredicas} Prédica${totalPredicas !== 1 ? 's' : ''}`;

                const audiosHtml = predicas.length === 0
                    ? `<p class="text-xs text-gray-400 text-center py-4 col-span-2">Esta serie aún no tiene audios cargados.</p>`
                    : predicas.map(p => `
                    <div class="sermon-card bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-3" id="predica-${serie.id}-${p.numero}">
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-3 min-w-0 flex-1">
                                <div class="flex bg-red-50 text-red-900 font-black text-lg w-10 h-10 items-center justify-center rounded-full shrink-0">
                                    ${p.numero}
                                </div>
                                <div class="min-w-0 flex-1">
                                    <h4 class="font-bold text-gray-900 text-sm md:text-base truncate">${escapeHtml(p.titulo)}</h4>
                                    <p class="text-xs text-gray-500 truncate">${escapeHtml(p.pasaje)}</p>
                                </div>
                            </div>
                                <div class="flex items-center gap-2 shrink-0">
                                    <button type="button" class="btn-favorito-predica p-2 rounded-lg text-gray-400 hover:text-yellow-500 transition" data-id="${p.numero}-${escapeHtml(serie.titulo)}" title="Favorito">☆</button>
                                    <span class="text-xs text-gray-400">${p.fecha}</span>
                                <button type="button" class="btn-compartir-predica p-2 rounded-lg text-gray-400 hover:text-red-900 hover:bg-red-50 transition"
                                     data-titulo="${escapeHtml(p.titulo)}" data-serie="${escapeHtml(serie.titulo || '')}" data-pasaje="${escapeHtml(p.pasaje || '')}" data-numero="${p.numero}" data-serieid="${serie.id}" title="Compartir prédica">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div class="custom-audio-player">
                            <audio data-src="${p.audioUrl}" class="hidden" preload="none"></audio>
                            <button class="audio-play-btn" aria-label="Reproducir">
                                <svg viewBox="0 0 24 24" class="play-icon"><path d="M8 5v14l11-7z" /></svg>
                                <svg viewBox="0 0 24 24" class="pause-icon hidden"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
                            </button>
                            <div class="audio-progress-container">
                                <div class="audio-progress-bar">
                                    <div class="audio-progress-fill"><div class="progress-knob"></div></div>
                                </div>
                                <div class="audio-time">0:00 / 0:00</div>
                                <div class="audio-loading">Cargando...</div>
                            </div>
                        </div>
                    </div>
                `).join('');

                return `
                <div class="accordion-item group bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden serie-item"
                      data-serie="${serie.titulo || ''}" data-predicador="${serie.predicador || ''}" data-pasajes="${(serie.predicas || []).map(p => p.pasaje || '').join('|')}">
                    <button type="button" class="accordion-summary flex flex-col md:flex-row cursor-pointer bg-white hover:bg-gray-50 transition select-none w-full text-left" aria-expanded="false">
                        <div class="w-full md:w-64 shrink-0 relative bg-gray-100 flex items-center justify-center overflow-hidden">
                            <img src="${serie.portada || 'imagenes/logo.png'}" alt="Portada Serie" loading="lazy"
                                class="w-full aspect-video object-cover" loading="lazy"
                                onerror="this.onerror=null;this.src='imagenes/logo.png';this.classList.add('p-6','object-contain');">
                            <div class="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-bold">
                                ${textoBadge}
                            </div>
                        </div>
                        <div class="p-5 md:p-6 flex-1 flex flex-col justify-center">
                            <div class="flex justify-between items-center gap-4">
                                <div>
                                    <h3 class="text-xl md:text-2xl font-bold text-gray-900 group-hover:text-red-900 transition leading-tight">
                                        ${escapeHtml(serie.titulo)}
                                    </h3>
                                    <div class="flex items-center gap-4 mt-3 text-sm font-medium text-gray-500">
                                        <span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> ${escapeHtml(serie.predicador)}</span>
                                        <span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${escapeHtml(serie.año)}</span>
                                    </div>
                                </div>
                                <span class="accordion-arrow text-3xl text-gray-300 shrink-0">▼</span>
                            </div>
                        </div>
                    </button>
                    <div class="accordion-content bg-gray-50 border-t border-gray-100">
                        ${serie.playlistYoutube ? `
                            <div class="mb-6">
                                <a href="${serie.playlistYoutube}" target="_blank" rel="noopener noreferrer"
                                    class="youtube-link flex items-center justify-center sm:justify-start gap-2 text-red-700 font-bold hover:text-red-900 transition group w-fit">
                                    <div class="bg-white border border-gray-200 p-2 rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                        <svg class="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                                        </svg>
                                    </div>
                                    <span class="underline decoration-red-200 underline-offset-4 group-hover:decoration-red-900">Ver serie en YouTube</span>
                                    <span class="text-lg">↗</span>
                                </a>
                            </div>
                        ` : ''}
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            ${audiosHtml}
                        </div>
                    </div>
                </div>
            `;
            }).join('');

            if (visibleCount < seriesData.length) {
                contenedor.innerHTML += `<div class="text-center mt-6"><button id="btn-cargar-mas" class="bg-red-900 text-white px-6 py-3 rounded-full font-bold hover:bg-red-800 transition">Cargar más</button></div>`;
            }

            const btnCargarMas = document.getElementById('btn-cargar-mas');
            if (btnCargarMas) {
                btnCargarMas.addEventListener('click', () => {
                    visibleCount += PAGE_SIZE;
                    renderSeries();
                });
            }

            // Inicializar controles interactivos una vez renderizado
            inicializarInteractividadPredicas();
        }

        // Abrir una prédica concreta desde su enlace (#predica-SERIE-NUM), usado
        // por la destacada, el banner de prédica nueva y los enlaces compartidos.
        function abrirPredicaEnSerie(serieId, numero) {
            let card = document.getElementById(`predica-${serieId}-${numero}`);
            if (!card) {
                // La serie puede estar fuera de las primeras 6: cargar más y reintentar
                const idx = seriesData.findIndex(s => s.id === serieId);
                if (idx === -1) return;
                if (idx >= visibleCount) {
                    visibleCount = idx + 1;
                    renderSeries();
                    card = document.getElementById(`predica-${serieId}-${numero}`);
                }
                if (!card) return;
            }
            const item = card.closest('.accordion-item');
            if (!item) return;
            const content = item.querySelector('.accordion-content');
            const summary = item.querySelector('.accordion-summary');
            const arrow = item.querySelector('.accordion-arrow');
            if (content && !content.classList.contains('open')) {
                document.querySelectorAll('.accordion-content').forEach(c => { if (c !== content) c.classList.remove('open'); });
                document.querySelectorAll('.accordion-arrow').forEach(a => { if (a !== arrow) a.classList.remove('rotated'); });
                document.querySelectorAll('.accordion-summary').forEach(s => s.setAttribute('aria-expanded', 'false'));
                content.classList.add('open');
                if (arrow) arrow.classList.add('rotated');
                if (summary) summary.setAttribute('aria-expanded', 'true');
                cargarAudiosDeSerie(content);
            }
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        function abrirDesdeHash() {
            const m = location.hash.match(/^#predica-(.+)-(\d+)$/);
            if (m) abrirPredicaEnSerie(m[1], m[2]);
        }

        // Botón "Ver en la serie" de la destacada
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-ver-serie');
            if (!btn) return;
            abrirPredicaEnSerie(btn.dataset.serieid, btn.dataset.numero);
        });
        window.addEventListener('hashchange', abrirDesdeHash);

        renderSeries();
        abrirDesdeHash();
    } catch (error) {
        console.error("Error al cargar series:", error);
        contenedor.innerHTML = `<div class="p-8 text-center text-red-700">Error al cargar las series.</div>`;
    }
}

function inicializarInteractividadPredicas() {
    initAudioPlayers();
    document.querySelectorAll('.accordion-item').forEach(item => {
        const summary = item.querySelector('.accordion-summary');
        const content = item.querySelector('.accordion-content');
        const arrow = item.querySelector('.accordion-arrow');

        if (summary && content && arrow) {
            summary.addEventListener('click', () => {
                const isOpen = content.classList.contains('open');
                document.querySelectorAll('.accordion-content').forEach(c => {
                    if (c !== content) c.classList.remove('open');
                });
                document.querySelectorAll('.accordion-arrow').forEach(a => {
                    if (a !== arrow) a.classList.remove('rotated');
                });
                document.querySelectorAll('.accordion-summary').forEach(s => {
                    if (s !== summary) s.setAttribute('aria-expanded', 'false');
                });
                content.classList.toggle('open', !isOpen);
                arrow.classList.toggle('rotated', !isOpen);
                summary.setAttribute('aria-expanded', String(!isOpen));
                // Cargar los audios de la serie solo al abrirla (preload="none")
                if (!isOpen) cargarAudiosDeSerie(content);
            });
        }
    });

    // 3. Compartir prédica (Web Share API o Portapapeles)
    document.querySelectorAll('.btn-compartir-predica').forEach(btn => {
        // La destacada está fuera del contenedor y sobrevive a los re-renders:
        // no duplicar su listener cuando se pulsa "Cargar más".
        if (btn.dataset.init) return;
        btn.dataset.init = '1';
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const titulo = btn.getAttribute('data-titulo') || '';
            const serie = btn.getAttribute('data-serie') || '';
            const pasaje = btn.getAttribute('data-pasaje') || '';
            const url = `${window.location.origin}${window.location.pathname}#predica-${btn.getAttribute('data-serieid') || ''}-${btn.getAttribute('data-numero') || ''}`;

            const shareData = {
                title: `${titulo} - ${serie}`,
                text: `Escuchá la prédica "${titulo}" (${pasaje}) de la serie "${serie}" en ICGPM:`,
                url: url
            };

            if (navigator.share) {
                navigator.share(shareData).catch(() => { });
            } else {
                navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`)
                    .then(() => mostrarToast("¡Enlace copiado al portapapeles!"))
                    .catch(() => alert("Copiá este enlace: " + url));
            }
        });
    });

    // 5. Favoritos
    const favs = new Set(JSON.parse(localStorage.getItem('predicas-favs') || '[]'));
    document.querySelectorAll('.btn-favorito-predica').forEach(btn => {
        const id = btn.getAttribute('data-id');
        if (favs.has(id)) btn.textContent = '★';
        if (btn.dataset.init) return;
        btn.dataset.init = '1';
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (favs.has(id)) { favs.delete(id); btn.textContent = '☆'; }
            else { favs.add(id); btn.textContent = '★'; }
            localStorage.setItem('predicas-favs', JSON.stringify([...favs]));
        });
    });
    const searchInput = document.getElementById('search-series');
    const libroSelect = document.getElementById('filter-libro');
    const serieItems = document.querySelectorAll('.serie-item');
    const noResultsMsg = document.getElementById('no-results-message');

    // Poblar filtro de libros a partir de los pasajes existentes
    const libros = new Set();
    serieItems.forEach(item => {
        (item.getAttribute('data-pasajes') || '').split('|').forEach(p => {
            const m = p.trim().match(/^([0-9]*\s*[A-Za-zÁÉÍÓÚáéíóúñÑ]+)/);
            if (m && m[1]) libros.add(m[1].trim());
        });
    });
    if (libroSelect) {
        [...libros].sort().forEach(l => {
            const opt = document.createElement('option');
            opt.value = l.toLowerCase();
            opt.textContent = l;
            libroSelect.appendChild(opt);
        });
    }

    function aplicarFiltros() {
        const searchTerm = (searchInput ? searchInput.value : '').toLowerCase().trim();
        const libro = libroSelect ? libroSelect.value : '';
        let visibleCount = 0;
        serieItems.forEach(item => {
            const serie = (item.getAttribute('data-serie') || '').toLowerCase();
            const predicador = (item.getAttribute('data-predicador') || '').toLowerCase();
            const pasajes = (item.getAttribute('data-pasajes') || '').toLowerCase();
            const matchSearch = !searchTerm || serie.includes(searchTerm) || predicador.includes(searchTerm);
            const matchLibro = !libro || pasajes.includes(libro);
            if (matchSearch && matchLibro) {
                item.style.display = 'block';
                visibleCount++;
            } else {
                item.style.display = 'none';
            }
        });
        if (noResultsMsg) noResultsMsg.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    if (searchInput) searchInput.addEventListener('input', aplicarFiltros);
    if (libroSelect) libroSelect.addEventListener('change', aplicarFiltros);
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

document.addEventListener('DOMContentLoaded', cargarYRenderizarSeries);
