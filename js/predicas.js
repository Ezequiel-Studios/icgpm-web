import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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

async function cargarYRenderizarSeries() {
    const contenedor = document.getElementById('contenedor-series');
    if (!contenedor) return;

    renderizarSkeletonSeries(contenedor);

    try {
        const snapshot = await getDocs(collection(db, "series"));
        const seriesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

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

        contenedor.innerHTML = seriesData.map(serie => {
            const predicas = serie.predicas || [];
            const totalPredicas = predicas.length;
            const textoBadge = `${totalPredicas} Prédica${totalPredicas !== 1 ? 's' : ''}`;

            const audiosHtml = predicas.length === 0
                ? `<p class="text-xs text-gray-400 text-center py-4 col-span-2">Esta serie aún no tiene audios cargados.</p>`
                : predicas.map(p => `
                    <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-3">
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-3 min-w-0 flex-1">
                                <div class="flex bg-red-50 text-red-900 font-black text-lg w-10 h-10 items-center justify-center rounded-full shrink-0">
                                    ${p.numero}
                                </div>
                                <div class="min-w-0 flex-1">
                                    <h4 class="font-bold text-gray-900 text-sm md:text-base truncate">${p.titulo}</h4>
                                    <p class="text-xs text-gray-500 truncate">${p.pasaje}</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-2 shrink-0">
                                <span class="text-xs text-gray-400">${p.fecha}</span>
                                <button type="button" class="btn-compartir-predica p-2 rounded-lg text-gray-400 hover:text-red-900 hover:bg-red-50 transition"
                                    data-titulo="${p.titulo}" data-serie="${serie.titulo || ''}" data-pasaje="${p.pasaje || ''}" title="Compartir prédica">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div class="custom-audio-player">
                            <audio src="${p.audioUrl}" class="hidden" preload="metadata"></audio>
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
                     data-serie="${serie.titulo || ''}" data-predicador="${serie.predicador || ''}">
                    <div class="accordion-summary flex flex-col md:flex-row cursor-pointer bg-white hover:bg-gray-50 transition select-none">
                        <div class="w-full md:w-64 shrink-0 relative bg-gray-100 flex items-center justify-center overflow-hidden">
                            <img src="${serie.portada || 'imagenes/logo.png'}" alt="Portada Serie"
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
                                        ${serie.titulo}
                                    </h3>
                                    <div class="flex items-center gap-4 mt-3 text-sm font-medium text-gray-500">
                                        <span class="flex items-center gap-1">👤 ${serie.predicador}</span>
                                        <span class="flex items-center gap-1">📅 ${serie.año}</span>
                                    </div>
                                </div>
                                <span class="accordion-arrow text-3xl text-gray-300 shrink-0">▼</span>
                            </div>
                        </div>
                    </div>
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

        // Inicializar controles interactivos una vez renderizado
        inicializarInteractividadPredicas();

    } catch (error) {
        console.error("Error al cargar series:", error);
        contenedor.innerHTML = `<div class="p-8 text-center text-red-700">Error al cargar las series.</div>`;
    }
}

function inicializarInteractividadPredicas() {
    // 1. Reproductores de audio
    document.querySelectorAll('.custom-audio-player').forEach(player => {
        const audio = player.querySelector('audio');
        const playBtn = player.querySelector('.audio-play-btn');
        const playIcon = player.querySelector('.play-icon');
        const pauseIcon = player.querySelector('.pause-icon');
        const progressBar = player.querySelector('.audio-progress-bar');
        const progressFill = player.querySelector('.audio-progress-fill');
        const timeDisplay = player.querySelector('.audio-time');
        const loadingDisplay = player.querySelector('.audio-loading');

        let isDragging = false;

        audio.addEventListener('loadstart', () => {
            if (loadingDisplay) loadingDisplay.classList.add('active');
            if (timeDisplay) timeDisplay.style.display = 'none';
        });
        audio.addEventListener('loadeddata', () => {
            if (loadingDisplay) loadingDisplay.classList.remove('active');
            if (timeDisplay) timeDisplay.style.display = 'block';
        });

        playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (audio.paused) {
                document.querySelectorAll('audio').forEach(a => {
                    if (a !== audio) {
                        a.pause();
                        const otherPlayer = a.closest('.custom-audio-player');
                        if (otherPlayer) {
                            otherPlayer.querySelector('.play-icon').classList.remove('hidden');
                            otherPlayer.querySelector('.pause-icon').classList.add('hidden');
                        }
                    }
                });
                audio.play();
                playIcon.classList.add('hidden');
                pauseIcon.classList.remove('hidden');
            } else {
                audio.pause();
                playIcon.classList.remove('hidden');
                pauseIcon.classList.add('hidden');
            }
        });

        audio.addEventListener('timeupdate', () => {
            if (audio.duration && !isDragging) {
                const percent = (audio.currentTime / audio.duration) * 100;
                progressFill.style.width = percent + '%';
                timeDisplay.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
            }
        });

        const updateScrub = (clientX) => {
            const rect = progressBar.getBoundingClientRect();
            let percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            progressFill.style.width = (percent * 100) + '%';
            if (audio.duration) {
                timeDisplay.textContent = formatTime(percent * audio.duration) + ' / ' + formatTime(audio.duration);
            }
            return percent;
        };

        progressBar.addEventListener('mousedown', (e) => {
            isDragging = true;
            updateScrub(e.clientX);
            const onMouseMove = (moveEv) => updateScrub(moveEv.clientX);
            const onMouseUp = (upEv) => {
                isDragging = false;
                if (audio.duration) audio.currentTime = updateScrub(upEv.clientX) * audio.duration;
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });

        audio.addEventListener('ended', () => {
            playIcon.classList.remove('hidden');
            pauseIcon.classList.add('hidden');
            progressFill.style.width = '0%';
            isDragging = false;
        });
    });

    // 2. Acordeones de Series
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
                content.classList.toggle('open', !isOpen);
                arrow.classList.toggle('rotated', !isOpen);
            });
        }
    });

    // 3. Compartir prédica (Web Share API o Portapapeles)
    document.querySelectorAll('.btn-compartir-predica').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const titulo = btn.getAttribute('data-titulo') || '';
            const serie = btn.getAttribute('data-serie') || '';
            const pasaje = btn.getAttribute('data-pasaje') || '';
            const url = window.location.href;

            const shareData = {
                title: `${titulo} - ${serie}`,
                text: `Escuchá la prédica "${titulo}" (${pasaje}) de la serie "${serie}" en ICGPM:`,
                url: url
            };

            if (navigator.share) {
                navigator.share(shareData).catch(() => {});
            } else {
                navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`)
                    .then(() => mostrarToast("¡Enlace copiado al portapapeles!"))
                    .catch(() => alert("Copiá este enlace: " + url));
            }
        });
    });

    // 4. Buscador en tiempo real
    const searchInput = document.getElementById('search-series');
    if (searchInput) {
        const serieItems = document.querySelectorAll('.serie-item');
        const noResultsMsg = document.getElementById('no-results-message');

        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            let visibleCount = 0;

            serieItems.forEach(item => {
                const serie = (item.getAttribute('data-serie') || '').toLowerCase();
                const predicador = (item.getAttribute('data-predicador') || '').toLowerCase();

                if (serie.includes(searchTerm) || predicador.includes(searchTerm)) {
                    item.style.display = 'block';
                    visibleCount++;
                } else {
                    item.style.display = 'none';
                }
            });

            if (noResultsMsg) {
                noResultsMsg.style.display = visibleCount === 0 ? 'block' : 'none';
            }
        });
    }
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

document.addEventListener('DOMContentLoaded', cargarYRenderizarSeries);
