(function () {
    const KEY = 'icgpm-mini-player';
    let state = null;
    try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { state = null; }

    const bar = document.createElement('div');
    bar.id = 'mini-player';
    bar.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:9998;background:#1f1f1f;color:#fff;padding:10px 16px;display:none;align-items:center;gap:12px;font-size:14px;';
    bar.innerHTML = '<button id="mp-play" style="background:#7f1d1d;border:none;color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;">▶</button><div style="flex:1;min-width:0;"><div id="mp-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;"></div><div id="mp-time" style="font-size:12px;color:#aaa;"></div></div><button id="mp-close" style="background:transparent;border:none;color:#aaa;cursor:pointer;font-size:18px;">×</button>';
    document.body.appendChild(bar);

    const audio = new Audio();
    let playing = false;

    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }

    function render() {
        if (!state) { bar.style.display = 'none'; return; }
        bar.style.display = 'flex';
        document.getElementById('mp-title').textContent = state.title || 'Audio';
        document.getElementById('mp-play').textContent = playing ? '⏸' : '▶';
    }

    function playState() {
        if (!state || !state.src) return;
        audio.src = state.src;
        audio.currentTime = state.time || 0;
        audio.play().then(() => { playing = true; render(); }).catch(() => {});
    }

    document.getElementById('mp-play').addEventListener('click', () => {
        if (playing) { audio.pause(); playing = false; render(); }
        else { playState(); }
    });
    document.getElementById('mp-close').addEventListener('click', () => {
        audio.pause(); state = null; playing = false; save(); render();
    });
    audio.addEventListener('timeupdate', () => {
        if (state) { state.time = audio.currentTime; save(); }
        const t = document.getElementById('mp-time');
        if (t) t.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration || 0);
    });
    audio.addEventListener('ended', () => { playing = false; render(); });

    function formatTime(s) {
        if (isNaN(s)) return '0:00';
        const m = Math.floor(s / 60), sec = Math.floor(s % 60);
        return m + ':' + (sec < 10 ? '0' : '') + sec;
    }

    // Expose global to set track
    window.MiniPlayer = {
        play: (src, title) => {
            state = { src, title, time: 0 };
            save();
            playState();
        }
    };

    // Resume if state exists
    if (state && state.src) {
        audio.src = state.src;
        audio.currentTime = state.time || 0;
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
            const title = player.querySelector('.audio-time') ? '' : '';
            const h4 = player.closest('.accordion-item') && player.closest('.accordion-item').querySelector('h4');
            window.MiniPlayer.play(audioEl.src, h4 ? h4.textContent : 'Prédica');
        }
    }, true);
})();
