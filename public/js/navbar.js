/**
 * Navbar - ICGPM
 * Genera e inserta la navegación completa sin usar document.write()
 */

(function () {
    const navbarHTML = `
    <button id="mobile-menu-button"
        class="lg:hidden fixed top-4 right-6 w-12 h-12 flex flex-col justify-center items-center gap-1.5 focus:outline-none rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white transition-colors z-[100]"
        aria-label="Abrir Menú">
        <span class="hamburger-line block w-6 h-0.5 bg-red-900 rounded-full"></span>
        <span class="hamburger-line block w-6 h-0.5 bg-red-900 rounded-full"></span>
        <span class="hamburger-line block w-6 h-0.5 bg-red-900 rounded-full"></span>
    </button>

    <nav class="fixed top-0 w-full bg-white/95 backdrop-blur-md shadow-md z-40 border-b border-gray-100 h-20">
        <div class="container mx-auto px-6 h-full flex justify-between items-center relative">

            <a href="index.html" class="flex items-center gap-3 hover:opacity-80 transition">
                <img src="imagenes/logo.png" alt="Logo ICGPM" class="h-10 w-auto object-contain" loading="lazy">
                <span class="text-2xl font-black text-red-900 tracking-tighter">ICGPM</span>
            </a>

            <div class="hidden lg:flex space-x-8 font-medium text-sm uppercase tracking-wide" id="desktop-nav-links">
                <a href="index.html" data-page="index.html" class="nav-link text-gray-600 hover:text-red-800 transition">Inicio</a>
                <a href="predicas.html" data-page="predicas.html" class="nav-link text-gray-600 hover:text-red-800 transition">Prédicas</a>
                <a href="radio.html" data-page="radio.html" class="nav-link text-gray-600 hover:text-red-800 transition">Radio</a>
                <a href="historia.html" data-page="historia.html" class="nav-link text-gray-600 hover:text-red-800 transition">Historia</a>
                <a href="confesion.html" data-page="confesion.html" class="nav-link text-gray-600 hover:text-red-800 transition">Confesión 1689</a>
                <a href="ofrendar.html" data-page="ofrendar.html" class="nav-link text-gray-600 hover:text-red-800 transition">Ofrendar</a>
            </div>

            <div class="hidden lg:flex items-center gap-4">
                <a href="https://wa.me/5492804199888" target="_blank"
                    class="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-full font-bold hover:bg-green-700 transition shadow-lg shadow-green-100 wa-link">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                    <span>WhatsApp</span>
                </a>
            </div>
        </div>
    </nav>

    <div id="menu-overlay"
        class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] hidden opacity-0 transition-opacity duration-500">
    </div>

    <div id="mobile-menu-drawer"
        class="fixed top-0 right-0 h-full w-[70%] max-w-sm bg-white shadow-2xl z-[95] transform translate-x-full transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) flex flex-col border-l border-gray-100">

        <div class="h-24 flex items-center px-8 border-b border-gray-50 bg-gray-50/50">
            <span class="text-xs font-bold text-gray-400 tracking-widest uppercase">Navegación</span>
        </div>

        <div id="menu-links-container" class="flex flex-col p-8 space-y-6 overflow-y-auto h-full">

            <a href="index.html"
                class="menu-link text-xl font-bold text-gray-800 hover:text-red-900 transition flex items-center gap-4"
                style="animation-delay: 100ms">
                Inicio
            </a>

            <a href="predicas.html"
                class="menu-link text-xl font-bold text-gray-800 hover:text-red-900 transition flex items-center gap-4"
                style="animation-delay: 200ms">
                Prédicas
            </a>

            <a href="radio.html"
                class="menu-link text-xl font-bold text-gray-800 hover:text-red-900 transition flex items-center gap-4"
                style="animation-delay: 250ms">
                Radio 24/7
            </a>

            <a href="historia.html"
                class="menu-link text-xl font-bold text-gray-800 hover:text-red-900 transition flex items-center gap-4"
                style="animation-delay: 300ms">
                Historia
            </a>

            <a href="confesion.html"
                class="menu-link text-xl font-bold text-gray-800 hover:text-red-900 transition flex items-center gap-4"
                style="animation-delay: 350ms">
                Confesión 1689
            </a>

            <a href="ofrendar.html"
                class="menu-link text-xl font-bold text-gray-800 hover:text-red-900 transition flex items-center gap-4"
                style="animation-delay: 400ms">
                Ofrendar
            </a>

            <div class="h-px bg-gray-100 w-full my-4 menu-link" style="animation-delay: 450ms"></div>

            <a href="https://wa.me/5492804199888" target="_blank"
                class="menu-link flex items-center gap-4 text-lg font-bold text-green-600"
                style="animation-delay: 550ms">
                <span class="bg-green-100 p-2 rounded-full">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                </span>
                WhatsApp
            </a>
        </div>
    </div>
    `;

    // Insertar el navbar al principio del body cuando el DOM esté listo
    if (document.body) {
        document.body.insertAdjacentHTML('afterbegin', navbarHTML);
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            document.body.insertAdjacentHTML('afterbegin', navbarHTML);
        });
    }

    // Marcar página activa en el menú desktop
    const __page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/i, '').toLowerCase();
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('#desktop-nav-links .nav-link').forEach((a) => {
            const page = a.dataset.page.replace(/\.html$/i, '').toLowerCase();
            if (page === __page) {
                a.classList.remove('text-gray-600');
                a.classList.add('text-red-900', 'font-bold', 'border-b-2', 'border-red-900', 'pb-1');
            }
        });
    });
})();
