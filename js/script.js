// --- MENÚ MÓVIL (TU CÓDIGO ORIGINAL) ---
const btn = document.getElementById('mobile-menu-button');
const drawer = document.getElementById('mobile-menu-drawer');
const overlay = document.getElementById('menu-overlay');
const linksContainer = document.getElementById('menu-links-container');
const body = document.body;

function toggleMenu() {
    if(!btn) return;
    let isMenuOpen = btn.classList.contains('active');
    if (!isMenuOpen) {
        btn.classList.add('active');
        drawer.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.remove('opacity-0'), 10);
        if(linksContainer) linksContainer.classList.add('menu-visible');
        body.style.overflow = 'hidden';
        btn.setAttribute('aria-expanded', 'true');
    } else {
        btn.classList.remove('active');
        drawer.classList.add('translate-x-full');
        overlay.classList.add('opacity-0');
        setTimeout(() => overlay.classList.add('hidden'), 500);
        if(linksContainer) linksContainer.classList.remove('menu-visible');
        body.style.overflow = '';
        btn.setAttribute('aria-expanded', 'false');
    }
}

if (btn) {
    btn.addEventListener('click', toggleMenu);
    if(overlay) overlay.addEventListener('click', toggleMenu);
    document.querySelectorAll('.menu-link').forEach(link => link.addEventListener('click', toggleMenu));
}

// --- BOTÓN VOLVER ARRIBA (TU CÓDIGO ORIGINAL) ---
const backToTop = document.getElementById('back-to-top');
if (backToTop) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) backToTop.classList.remove('opacity-0', 'pointer-events-none');
        else backToTop.classList.add('opacity-0', 'pointer-events-none');
    });
    backToTop.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'smooth' }); });
}

// --- AÑO AUTOMÁTICO (TU CÓDIGO ORIGINAL) ---
const yearSpan = document.getElementById('current-year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();


// ======================================================
//   LÓGICA DE AUDIOS, BÚSQUEDA Y ACORDEONES (NUEVO)
// ======================================================
document.addEventListener('DOMContentLoaded', () => {
    // 0. RENDERIZAR SERIES SI EXISTE EL GENERADOR
    if (typeof renderizarSeries === 'function') {
        renderizarSeries();
    }

    // 1. REPRODUCTORES DE AUDIO (continúa igual tu código...)
    const audioPlayers = document.querySelectorAll('.custom-audio-player');
    
    if (audioPlayers.length > 0) {
        audioPlayers.forEach(player => {
            const audio = player.querySelector('audio');
            const playBtn = player.querySelector('.audio-play-btn');
            const playIcon = player.querySelector('.play-icon');
            const pauseIcon = player.querySelector('.pause-icon');
            const progressBar = player.querySelector('.audio-progress-bar');
            const progressFill = player.querySelector('.audio-progress-fill');
            const timeDisplay = player.querySelector('.audio-time');
            const loadingDisplay = player.querySelector('.audio-loading');

            let isDragging = false;

            // Carga
            audio.addEventListener('loadstart', () => {
                if(loadingDisplay) loadingDisplay.classList.add('active');
                if(timeDisplay) timeDisplay.style.display = 'none';
            });
            audio.addEventListener('loadeddata', () => {
                if(loadingDisplay) loadingDisplay.classList.remove('active');
                if(timeDisplay) timeDisplay.style.display = 'block';
            });

            // Play / Pause
            playBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (audio.paused) {
                    // Pausar otros audios
                    document.querySelectorAll('audio').forEach(a => {
                        if(a !== audio) {
                            a.pause();
                            const otherPlayer = a.closest('.custom-audio-player');
                            if(otherPlayer) {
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

            // Actualizar barra (si no se está arrastrando)
            audio.addEventListener('timeupdate', () => {
                if (audio.duration && !isDragging) {
                    const percent = (audio.currentTime / audio.duration) * 100;
                    progressFill.style.width = percent + '%';
                    timeDisplay.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
                }
            });

            // --- LÓGICA DE ARRASTRE (DRAG) ---
            const updateScrub = (clientX) => {
                const rect = progressBar.getBoundingClientRect();
                let percent = (clientX - rect.left) / rect.width;
                if (percent < 0) percent = 0;
                if (percent > 1) percent = 1;
                
                progressFill.style.width = (percent * 100) + '%';
                
                if (audio.duration) {
                    const newTime = percent * audio.duration;
                    timeDisplay.textContent = formatTime(newTime) + ' / ' + formatTime(audio.duration);
                }
                return percent;
            };

            const startDrag = (e) => {
                isDragging = true;
                if(e.cancelable) e.preventDefault();
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                updateScrub(clientX);
            };

            const doDrag = (e) => {
                if (!isDragging) return;
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                updateScrub(clientX);
            };

            const stopDrag = (e) => {
                if (!isDragging) return;
                isDragging = false;
                const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
                const finalPercent = updateScrub(clientX);
                if(audio.duration) audio.currentTime = finalPercent * audio.duration;
            };

            // Eventos Mouse
            progressBar.addEventListener('mousedown', (e) => {
                startDrag(e);
                document.addEventListener('mousemove', doDrag);
                document.addEventListener('mouseup', (e) => {
                    stopDrag(e);
                    document.removeEventListener('mousemove', doDrag);
                }, {once: true});
            });

            // Eventos Touch (Celular)
            progressBar.addEventListener('touchstart', (e) => {
                startDrag(e);
                document.addEventListener('touchmove', doDrag, {passive: false});
                document.addEventListener('touchend', (e) => {
                    stopDrag(e);
                    document.removeEventListener('touchmove', doDrag);
                }, {once: true});
            }, {passive: false});

            // Al terminar
            audio.addEventListener('ended', () => {
                playIcon.classList.remove('hidden');
                pauseIcon.classList.add('hidden');
                progressFill.style.width = '0%';
                isDragging = false;
            });
        });
    }

    // 2. FILTRO DE BÚSQUEDA CON "SIN RESULTADOS"
    const searchInput = document.getElementById('search-series');
    if(searchInput) {
        const serieItems = document.querySelectorAll('.serie-item');
        const noResultsMsg = document.getElementById('no-results-message'); // El cartel nuevo

        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            let visibleCount = 0; // Contador de tarjetas visibles

            serieItems.forEach(item => {
                const serie = item.getAttribute('data-serie').toLowerCase();
                const predicador = item.getAttribute('data-predicador').toLowerCase();
                
                if (serie.includes(searchTerm) || predicador.includes(searchTerm)) {
                    item.style.display = 'block';
                    visibleCount++; // Encontramos una coincidencia
                } else {
                    item.style.display = 'none';
                }
            });

            // Lógica del Estado Vacío
            if (visibleCount === 0 && noResultsMsg) {
                noResultsMsg.style.display = 'block'; // Mostrar cartel si no hay nada
            } else if (noResultsMsg) {
                noResultsMsg.style.display = 'none'; // Ocultar cartel si hay resultados
            }
        });
    }

    // 3. CONTADOR Y ACORDEONES
    const series = document.querySelectorAll('.serie-item');
    if (series.length > 0) {
        // Contador
        series.forEach(serie => {
            const predicasCount = serie.querySelectorAll('.custom-audio-player').length;
            const badge = serie.querySelector('.absolute.bottom-2.right-2');
            if (badge && predicasCount > 0) {
                badge.textContent = `${predicasCount} Prédica${predicasCount !== 1 ? 's' : ''}`;
            }
        });

        // Acordeones
        document.querySelectorAll('.accordion-item').forEach(item => {
            const summary = item.querySelector('.accordion-summary');
            const content = item.querySelector('.accordion-content');
            const arrow = item.querySelector('.accordion-arrow');
            
            if(summary && content && arrow) {
                summary.addEventListener('click', () => {
                    const isOpen = content.classList.contains('open');
                    // Cerrar otros
                    document.querySelectorAll('.accordion-content').forEach(c => {
                        if (c !== content) c.classList.remove('open');
                    });
                    document.querySelectorAll('.accordion-arrow').forEach(a => {
                        if (a !== arrow) a.classList.remove('rotated');
                    });
                    // Abrir/Cerrar actual
                    content.classList.toggle('open');
                    arrow.classList.toggle('rotated');
                });
            }
        });
    }

    // Helper: Formato de tiempo
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
});