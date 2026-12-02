export function initAudioPlayers() {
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
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
}
