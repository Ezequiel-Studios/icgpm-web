/**
 * Script Global - ICGPM
 * Menú móvil, botón volver arriba, año actual y registro de PWA.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. MENÚ MÓVIL ---
    const btn = document.getElementById('mobile-menu-button');
    const drawer = document.getElementById('mobile-menu-drawer');
    const overlay = document.getElementById('menu-overlay');
    const linksContainer = document.getElementById('menu-links-container');
    const body = document.body;

    function toggleMenu() {
        if (!btn) return;
        const isMenuOpen = btn.classList.contains('active');
        if (!isMenuOpen) {
            btn.classList.add('active');
            if (drawer) drawer.classList.remove('translate-x-full');
            if (overlay) {
                overlay.classList.remove('hidden');
                setTimeout(() => overlay.classList.remove('opacity-0'), 10);
            }
            if (linksContainer) linksContainer.classList.add('menu-visible');
            body.style.overflow = 'hidden';
            btn.setAttribute('aria-expanded', 'true');
        } else {
            btn.classList.remove('active');
            if (drawer) drawer.classList.add('translate-x-full');
            if (overlay) {
                overlay.classList.add('opacity-0');
                setTimeout(() => overlay.classList.add('hidden'), 500);
            }
            if (linksContainer) linksContainer.classList.remove('menu-visible');
            body.style.overflow = '';
            btn.setAttribute('aria-expanded', 'false');
        }
    }

    if (btn) {
        btn.addEventListener('click', toggleMenu);
        if (overlay) overlay.addEventListener('click', toggleMenu);
        document.querySelectorAll('.menu-link').forEach(link => {
            link.addEventListener('click', toggleMenu);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && btn.classList.contains('active')) toggleMenu();
        });
    }

    // --- 2. BOTÓN VOLVER ARRIBA ---
    const backToTop = document.getElementById('back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTop.classList.remove('opacity-0', 'pointer-events-none');
            } else {
                backToTop.classList.add('opacity-0', 'pointer-events-none');
            }
        });
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- 3. AÑO AUTOMÁTICO EN EL FOOTER ---
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // --- 5. MODO OSCURO GLOBAL ---
    // Botón flotante creado dinámicamente
    const btnDark = document.createElement('button');
    btnDark.id = 'btn-dark-mode';
    btnDark.className = 'flex items-center justify-center w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 transition-all border border-gray-200';
    btnDark.setAttribute('aria-label', 'Alternar modo oscuro');
    const navContainer = document.querySelector('nav .hidden.md\\:flex.items-center.gap-4') || document.querySelector('nav .flex.items-center.gap-4');
    if (navContainer) {
        navContainer.insertBefore(btnDark, navContainer.firstChild);
    } else {
        btnDark.className = 'fixed bottom-8 right-8 z-[9999] bg-gray-900 text-white p-3 rounded-full shadow-2xl hover:scale-110 transition-all border-2 border-white';
        document.body.appendChild(btnDark);
    }

    let isDark = false;
    try {
        const stored = localStorage.getItem('icgpm-dark-mode');
        if (stored !== null) {
            isDark = stored === 'true';
        }
        // Siempre arranca en modo claro por defecto, el usuario elige si quiere oscuro
    } catch (e) { }
    function aplicarDark(dark) {
        isDark = dark;
        document.documentElement.classList.toggle('dark', dark);
        document.body.classList.toggle('dark-mode', dark);
        btnDark.textContent = dark ? '☀️' : '🌙';
        try { localStorage.setItem('icgpm-dark-mode', dark); } catch (e) { }
    }
    aplicarDark(isDark);
    btnDark.addEventListener('click', () => aplicarDark(!isDark));

    // --- 4. REGISTRO DE SERVICE WORKER (PWA) ---
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => {
                // Service worker registrado
            })
            .catch(err => {
                console.warn('Error al registrar Service Worker:', err);
            });
    }
});
