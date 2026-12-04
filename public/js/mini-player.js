(function () {
    const KEY = 'icgpm-mini-player';
    let state = null;
    try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { state = null; }

    const bar = document.createElement('div');
    bar.id = 'mini-player';
    bar.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:9998;background:#1f1f1f;color:#fff;padding:10px 16px;display:none;align-items:center;gap:12px;font-size:14px;';
    bar.innerHTML = '<button id="mp-play" style="background:#7f1d1d;border:none;color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;">▶</button><div style="flex:1;min-width:0;"><div id="mp-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;"></div><div id="mp-time" style="font-size:12px;color:#aaa;"></div></div><button id="mp-close" style="background:transparent;border:none;color:#aaa;cursor:pointer;font-size:18px;">×</button>';
    document.body.appendChild(bar);

    // El mini-player NO tiene audio propio cuando suena un reproductor inline:
    // controla ESE <audio> para no sonar dos veces a la vez. Antes creaba su
    // propio Audio con el mismo src mientras el inline tambien sonaba (el
    // doble audio). El Audio aparte solo existe para retomar lo guardado al
    // recargar la pagina, cuando no hay ningun reproductor inline sonando.
    const fallbackAudio = new Audio();
    let audio = null; // elemento controlado ahora (inline o fallback)
    let playing = false;

    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
    }

    function onPlay() { playing = true; render(); }
    function onPause() { playing = false; render(); }
    function onTime() {
        if (!audio) return;
        if (state) { state.time = audio.currentTime; save(); }
        const t = document.getElementById('mp-time');
        if (t) t.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration || 0);
    }
    function onEnded() { playing = false; render(); }

    function attach(el) {
        if (audio === el) return;
        detach();
        audio = el;
        audio.addEventListener('play', onPlay);
        audio.addEventListener('pause', onPause);
        audio.addEventListener('timeupdate', onTime);
        audio.addEventListener('ended', onEnded);
    }
    function detach() {
        if (!audio) return;
        audio.removeEventListener('play', onPlay);
        audio.removeEventListener('pause', onPause);
        audio.removeEventListener('timeupdate', onTime);
        audio.removeEventListener('ended', onEnded);
        audio = null;
    }

    function render() {
        // Cuando el mini-player está visible, el body lleva la clase que sube
        // el botón de WhatsApp y el "volver arriba" por encima de la barra.
        document.body.classList.toggle('mini-player-visible', !!state);
        if (!state) { bar.style.display = 'none'; return; }
        bar.style.display = 'flex';
        document.getElementById('mp-title').textContent = state.title || 'Audio';
        document.getElementById('mp-play').textContent = playing ? '⏸' : '▶';
    }

    function playState() {
        if (!state || !state.src) return;
        attach(fallbackAudio);
        fallbackAudio.src = state.src;
        fallbackAudio.currentTime = state.time || 0;
        const p = fallbackAudio.play();
        if (p && p.catch) p.catch(() => { });
    }

    document.getElementById('mp-play').addEventListener('click', () => {
        if (!audio) { playState(); return; }
        if (playing) audio.pause();
        else { const p = audio.play(); if (p && p.catch) p.catch(() => { }); }
    });
    document.getElementById('mp-close').addEventListener('click', () => {
        if (audio) audio.pause();
        state = null; playing = false; save(); render();
    });

    function formatTime(s) {
        if (isNaN(s)) return '0:00';
        const m = Math.floor(s / 60), sec = Math.floor(s % 60);
        return m + ':' + (sec < 10 ? '0' : '') + sec;
    }

    // Expose global to set track
    window.MiniPlayer = {
        play: (src, title, audioEl) => {
            state = { src, title, time: 0 };
            save();
            if (audioEl) {
                // El reproductor inline ya esta sonando (o por sonar): solo
                // adoptarlo, sin tocar su reproduccion ni crear otro Audio.
                attach(audioEl);
                playing = !audioEl.paused;
                render();
            } else {
                playState();
            }
        }
    };

    // Resume if state exists
    if (state && state.src) {
        attach(fallbackAudio);
        fallbackAudio.src = state.src;
        fallbackAudio.currentTime = state.time || 0;
        render();
        // don't auto-play; user can resume
    }

    // Hook into existing audio play buttons: store last played src
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.audio-play-btn');
        if (!btn) return;
        const player = btn.closest('.custom-audio-player');
        const audioEl = player && player.querySelector('audio');
        if (audioEl && audioEl.src) {
            // Título del sermón que suena (antes tomaba el primer h4 de toda
            // la serie, no el de la tarjeta que se apretó).
            const card = player.closest('.sermon-card') || player.closest('.accordion-item');
            const h4 = card && card.querySelector('h4');
            window.MiniPlayer.play(audioEl.src, h4 ? h4.textContent : 'Prédica', audioEl);
        }
    }, true);
})();
