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

    // --- 5. ANIMACIÓN DE APARICIÓN AL HACER SCROLL ---
    // Marca que el JS está activo (el CSS solo oculta con html.js) y
    // revela cada .reveal cuando entra en pantalla.
    document.documentElement.classList.add('js');
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length) {
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            revealEls.forEach((el) => io.observe(el));
        } else {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        }
    }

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
