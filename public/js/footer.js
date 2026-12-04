/**
 * Footer - ICGPM
 * Genera e inserta el footer completo, botón "volver arriba" y WhatsApp flotante.
 * Usa insertAdjacentHTML como navbar.js (sin document.write).
 */

(function () {
    const footerHTML = `    <footer id="contacto" class="bg-gray-900 text-white pt-16 pb-8 px-6 mt-auto">
        <div class="container mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10 text-center md:text-left border-b border-gray-800 pb-10">
            <div>
                <h4 class="font-bold text-lg mb-4 text-red-500">Visítanos</h4>
                <p class="text-gray-300 mb-2">Sede vecinal R. González</p>
                <a href="https://www.google.com/maps/search/?api=1&query=Jose+Alberdi+800+Puerto+Madryn" target="_blank" rel="noopener noreferrer"
                    class="text-white font-medium hover:text-red-400 underline decoration-red-500 underline-offset-4">
                    José Alberdi 800 ↗
                </a>
                <p class="text-gray-500 text-sm mt-1">Puerto Madryn, Chubut</p>
            </div>
            <div>
                <h4 class="font-bold text-lg mb-4 text-red-500">Síguenos</h4>
                <div class="flex justify-center md:justify-start space-x-4">
                    <a href="https://www.instagram.com/i.c.g.p.m?igsh=MTc5anA0dTRrend5Zg==" target="_blank" rel="noopener noreferrer" data-site="instagram" class="bg-gray-800 p-3 rounded-full hover:bg-red-700 transition">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                        </svg>
                    </a>
                    <a href="https://www.facebook.com/share/1AMAReKF9b/" target="_blank" rel="noopener noreferrer" data-site="facebook"
                        class="bg-gray-800 p-3 rounded-full hover:bg-red-700 transition">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
                        </svg>
                    </a>
                    <a href="https://youtube.com/@icgpm?si=RWZcx5fAtwjbEeaI" target="_blank" rel="noopener noreferrer" data-site="youtube"
                        class="bg-gray-800 p-3 rounded-full hover:bg-red-700 transition">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                        </svg>
                    </a>
                </div>
            </div>
        </div>
        <div class="text-center mt-8 text-gray-400 text-sm">
            © <span id="current-year"></span> ICGPM. Todos los derechos reservados.
        </div>
    </footer>

    <button id="back-to-top"
        class="fixed bottom-8 right-8 bg-red-900 text-white p-4 rounded-full shadow-2xl opacity-0 pointer-events-none transition-all duration-300 hover:bg-red-800 hover:scale-110 z-40"
        aria-label="Volver arriba">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
    </button>

    <a href="https://wa.me/5492804199888" target="_blank" rel="noopener noreferrer"
        class="fixed bottom-6 left-6 z-50 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-4 py-3 rounded-full shadow-2xl hover:scale-105 transition-all text-sm font-bold wa-link"
        aria-label="Escribinos por WhatsApp">
        <svg class="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
        <span>Escribinos</span>
    </a>
`;

    // Insertar el footer al final del body. El script se carga al final del
    // body, así que document.body ya existe; si no, esperar al DOM listo.
    // Si el footer ya está insertado (doble carga del script), no duplicar.
    function insertFooter() {
        if (document.getElementById('contacto')) return;
        document.body.insertAdjacentHTML('beforeend', footerHTML);
    }

    if (document.body) {
        insertFooter();
    } else {
        document.addEventListener('DOMContentLoaded', insertFooter);
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    const y = document.getElementById('current-year');
    if (y) y.textContent = new Date().getFullYear();
});