// Confesión 1689: el texto de los 32 capítulos está estático en
// confesion.html (visible sin JS y para Google). Este archivo solo maneja
// navegación entre capítulos, índice, búsqueda, fuente y paginador.
document.addEventListener("DOMContentLoaded", () => {
    const D = window.CONFESION;
    if (!D || !D.capitulos) return;

    const C = D.capitulos;
    let cur = 0;
    let lastScrollY = 0;
    let ticking = false;

    const art = document.getElementById("art");
    const tocLinks = document.getElementById("toc-links");
    const pg = document.getElementById("pager");
    const scrim = document.getElementById("cbf-scrim");
    const btnCapitulos = document.getElementById("menu-capitulos-btn");

    function el(tag, className, text) {
        const e = document.createElement(tag);
        if (className) e.className = className;
        if (text != null) e.textContent = text;
        return e;
    }

    function link(className, text, href) {
        const a = el("a", className, text);
        a.href = href;
        return a;
    }

    function txt(str) {
        return document.createTextNode(str);
    }

    // Índice de capítulos: ya viene estático en el HTML (ítem 3); solo
    // generarlo por JS si el HTML no lo trae (compatibilidad).
    if (!tocLinks.children.length) {
        C.forEach(c => {
            const a = link("", `${c.n}. ${c.titulo}`, `#cap-${c.n}`);
            a.dataset.n = c.n;
            tocLinks.appendChild(a);
        });
    }

    // NOTA (ítem 3): el contenido de los 32 capítulos ya está estático en
    // confesion.html (antes lo generaban renderTabla/renderParrafo desde
    // confesion-data.js). Esas funciones se sacaron. Para regenerar el HTML
    // estático si cambia confesion-data.js, usar el script de build
    // gen_confesion.mjs (guardado junto al builder de previews).
    // confesion-data.js SIGUE cargándose: la búsqueda y el índice leen de ahí.

    function renderNavBtn(cls, n, label) {
        const a = link(cls, "", `#cap-${n}`);
        a.appendChild(el("small", "", label));
        a.appendChild(txt(`${n}. ${C[n - 1].titulo}`));
        return a;
    }

    function mostrarCapitulo(n) {
        const c = C[n - 1];
        cur = n;
        // Los 32 capítulos ya están estáticos en el HTML (ítem 3): solo se
        // muestra el actual y se ocultan los demás. Sin JS se ven todos.
        art.querySelectorAll('.cbf-capitulo').forEach(d => {
            d.style.display = Number(d.dataset.cap) === n ? '' : 'none';
        });

        pg.textContent = "";
        if (n > 1) pg.appendChild(renderNavBtn("prev", n - 1, "← Anterior"));
        if (n < C.length) pg.appendChild(renderNavBtn("next", n + 1, "Siguiente →"));


        Array.from(tocLinks.children).forEach(a => {
            const on = Number(a.dataset.n) === n;
            a.classList.toggle("on", on);
            if (on) a.scrollIntoView({ block: "nearest" });
        });

        document.title = `Cap. ${n} — ${D.titulo}`;
        window.scrollTo({ top: 0, behavior: "instant" });

        pg.classList.remove("pager-hidden");
        lastScrollY = 0;
        try { localStorage.setItem("cbf-last-cap", n); } catch (e) { }
    }

    function sincronizarRuta() {
        let hash = location.hash;
        if (!hash) {
            try {
                const last = localStorage.getItem("cbf-last-cap");
                if (last) hash = `#cap-${last}`;
            } catch (e) { }
        }
        const m = hash.match(/^#cap-(\d+)(?:-par-(\d+)(?:-(?:nota-\d+|aparte))?)?$/);
        const n = m ? Math.min(C.length, Math.max(1, Number(m[1]))) : 1;

        if (n !== cur) mostrarCapitulo(n);

        if (m && m[2]) {
            const t = document.getElementById(location.hash.slice(1));
            if (t) {
                t.scrollIntoView({ block: "center" });
                t.classList.add("hl");
                setTimeout(() => t.classList.remove("hl"), 2400);
            }
        }
        document.body.classList.remove("menu-capitulos-abierto");
    }

    // Control del tamaño de fuente
    let fs = 18;
    try {
        fs = Number(localStorage.getItem("cbf-fs")) || 18;
    } catch (e) { }

    function aplicarFuente(v) {
        fs = Math.min(26, Math.max(14, v));
        document.documentElement.style.setProperty("--cbf-fs", `${fs}px`);
        try {
            localStorage.setItem("cbf-fs", fs);
        } catch (e) { }
    }

    aplicarFuente(fs);

    document.getElementById("mas").onclick = () => aplicarFuente(fs + 1);
    document.getElementById("menos").onclick = () => aplicarFuente(fs - 1);

    if (btnCapitulos) {
        btnCapitulos.onclick = () => document.body.classList.toggle("menu-capitulos-abierto");
        const btnCompartir = document.getElementById("btn-compartir");
        if (btnCompartir) btnCompartir.addEventListener("click", () => {
            if (!cur) return;
            const url = `${location.origin}${location.pathname}#cap-${cur}`;
            if (navigator.share) navigator.share({ title: `Confesión 1689 - Cap. ${cur}`, url }).catch(() => { });
            else { navigator.clipboard.writeText(url).then(() => alert("Enlace copiado")); }
        });

        const searchInput = document.getElementById("confesion-search");
        const resultsBox = document.getElementById("confesion-results");

        function esc(s) {
            return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        }

        function textoCapitulo(c) {
            const partes = [c.titulo];
            (c.parrafos || []).forEach(p => {
                (p.bloques || []).forEach(b => {
                    if (b.tabla) {
                        partes.push(b.tabla.titulo || "");
                        (b.tabla.columnas || []).forEach(col => partes.push(col.join(" ")));
                        return;
                    }
                    b.forEach(g => {
                        if (g && g.t != null) partes.push(g.t);
                        else if (g && g.i != null) partes.push(g.i);
                    });
                });
                (p.notas || []).forEach(nt => partes.push(nt.texto || ""));
            });
            return partes.join(" ");
        }

        const textosCap = C.map(c => ({ n: c.n, titulo: c.titulo, texto: textoCapitulo(c) }));

        function quitarMarcas() {
            art.querySelectorAll("mark.cbf-mark").forEach(m => m.replaceWith(document.createTextNode(m.textContent)));
            art.normalize();
        }

        function resaltarEnArticulo(term) {
            quitarMarcas();
            if (!term) return;
            const lower = term.toLowerCase();
            const walker = document.createTreeWalker(art, NodeFilter.SHOW_TEXT, {
                acceptNode: (node) => {
                    if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                    const p = node.parentElement;
                    if (p && p.closest("sup, .cbf-kick, .credit, .notas")) return NodeFilter.FILTER_REJECT;
                    return NodeFilter.FILTER_ACCEPT;
                }
            });
            const nodes = [];
            let node;
            while ((node = walker.nextNode())) nodes.push(node);
            let first = null;
            nodes.forEach(nd => {
                const text = nd.nodeValue;
                let i = text.toLowerCase().indexOf(lower);
                if (i === -1) return;
                const frag = document.createDocumentFragment();
                let last = 0;
                while (i !== -1) {
                    frag.appendChild(document.createTextNode(text.slice(last, i)));
                    const mark = document.createElement("mark");
                    mark.className = "cbf-mark";
                    mark.textContent = text.slice(i, i + term.length);
                    frag.appendChild(mark);
                    if (!first) first = mark;
                    last = i + term.length;
                    i = text.toLowerCase().indexOf(lower, last);
                }
                frag.appendChild(document.createTextNode(text.slice(last)));
                nd.replaceWith(frag);
            });
            if (first) first.scrollIntoView({ block: "center" });
        }

        let pendingTerm = "";

        function buscar(term) {
            term = term.trim();
            const lower = term.toLowerCase();
            if (lower.length < 2) {
                resultsBox.classList.add("hidden");
                resultsBox.innerHTML = "";
                return;
            }
            const res = [];
            textosCap.forEach(c => {
                const idx = c.texto.toLowerCase().indexOf(lower);
                if (idx !== -1) {
                    const start = Math.max(0, idx - 40);
                    const snip = (start > 0 ? "…" : "") + c.texto.slice(start, idx + term.length + 60) + "…";
                    res.push({ n: c.n, titulo: c.titulo, snip });
                }
            });
            if (res.length === 0) {
                resultsBox.innerHTML = '<div class="cbf-result" style="cursor:default;color:#9ca3af;">Sin resultados</div>';
            } else {
                const total = res.length;
                resultsBox.innerHTML = res.slice(0, 50).map(r =>
                    `<button type="button" class="cbf-result" data-n="${r.n}"><span class="r-cap">Cap. ${r.n} — ${esc(r.titulo)}</span><span class="r-snip">${esc(r.snip)}</span></button>`
                ).join("") + (total > 50 ? `<div class="cbf-result" style="cursor:default;color:#9ca3af;">… y ${total - 50} más. Refiná la búsqueda.</div>` : "");
            }
            resultsBox.classList.remove("hidden");
        }

        if (searchInput) {
            searchInput.addEventListener("input", (e) => {
                pendingTerm = "";
                quitarMarcas();
                buscar(e.target.value);
            });
            searchInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    const first = resultsBox.querySelector(".cbf-result[data-n]");
                    if (first) first.click();
                } else if (e.key === "Escape") {
                    resultsBox.classList.add("hidden");
                }
            });
        }

        if (resultsBox) {
            resultsBox.addEventListener("click", (e) => {
                const btn = e.target.closest(".cbf-result[data-n]");
                if (!btn) return;
                const n = btn.getAttribute("data-n");
                pendingTerm = searchInput ? searchInput.value.trim() : "";
                location.hash = `#cap-${n}`;
                resultsBox.classList.add("hidden");
                setTimeout(() => { if (pendingTerm) resaltarEnArticulo(pendingTerm); }, 60);
            });
        }
    }
    if (scrim) {
        scrim.onclick = () => document.body.classList.remove("menu-capitulos-abierto");
    }

    // Barra de progreso de lectura
    const progressBar = document.createElement('div');
    progressBar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:#7f1d1d;z-index:9999;transition:width 0.1s;width:0%';
    document.body.appendChild(progressBar);
    window.addEventListener('scroll', () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
        progressBar.style.width = pct + '%';
    }, { passive: true });

    // Navegación por teclado entre capítulos
    window.addEventListener("keydown", (e) => {
        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
        if (e.key === "ArrowLeft" && cur > 1) {
            location.hash = `#cap-${cur - 1}`;
        } else if (e.key === "ArrowRight" && cur < C.length) {
            location.hash = `#cap-${cur + 1}`;
        }
    });

    // Guardar posición de lectura
    try { localStorage.setItem("cbf-last-cap", cur); } catch (e) { }

    // Detección de scroll en el pager
    lastScrollY = window.scrollY;

    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const currentScrollY = window.scrollY;
                const isAtBottom = (window.innerHeight + currentScrollY) >= (document.documentElement.scrollHeight - 40);

                if (currentScrollY > lastScrollY + 10 && currentScrollY > 120 && !isAtBottom) {
                    pg.classList.add("pager-hidden");
                } else if (currentScrollY < lastScrollY - 10 || isAtBottom) {
                    pg.classList.remove("pager-hidden");
                }

                lastScrollY = currentScrollY;
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    // Inicializar mostrando el primer capítulo
    sincronizarRuta();

    // También escuchar cambios en el hash de la URL
    window.addEventListener('hashchange', sincronizarRuta);
});

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
}