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

    // Cargar los 32 enlaces del índice
    C.forEach(c => {
        const a = link("", `${c.n}. ${c.titulo}`, `#cap-${c.n}`);
        a.dataset.n = c.n;
        tocLinks.appendChild(a);
    });

    // Renderizar tabla de libros canónicos (Capítulo 1)
    function renderTabla(t) {
        const d = el("div", "libros");
        const g = el("div", "cols");
        d.appendChild(el("h3", "", t.titulo));
        t.columnas.forEach(col => {
            const u = el("ul");
            col.forEach(x => u.appendChild(el("li", "", x)));
            g.appendChild(u);
        });
        d.appendChild(g);
        return d;
    }

    // Renderizar un párrafo con sus superíndices y notas
    function renderParrafo(c, p) {
        const id = `cap-${c.n}-par-${p.n}`;
        const s = el("section", "par");
        let first = true;
        s.id = id;

        p.bloques.forEach(b => {
            if (b.tabla) {
                s.appendChild(renderTabla(b.tabla));
                return;
            }
            const q = el("p");
            if (first) {
                q.appendChild(link("num", `${p.n}.`, `#${id}`));
                q.appendChild(txt(" "));
                first = false;
            }
            b.forEach(g => {
                if (g.t != null) {
                    q.appendChild(txt(g.t));
                } else if (g.i != null) {
                    q.appendChild(el("i", "", g.i));
                } else {
                    const star = g.sup === "*";
                    const sp = el("sup");
                    const a = link("", String(g.sup), `#${id}${star ? "-aparte" : `-nota-${g.sup}`}`);
                    const n = star ? (p.notaAparte || [])[0] : p.notas.find(x => x.n === g.sup);
                    if (n) {
                        a.title = n.texto;
                    }
                    sp.appendChild(a);
                    q.appendChild(sp);
                }
            });
            s.appendChild(q);
        });

        if (p.notas.length || p.notaAparte) {
            const w = el("div", "notas");
            p.notas.forEach(n => {
                const d = el("div", "nota cursor-pointer hover:bg-red-50 transition rounded");
                d.id = `${id}-nota-${n.n}`;
                d.appendChild(el("b", "", `${n.n}.`));
                d.appendChild(txt(n.texto));
                w.appendChild(d);
            });
            (p.notaAparte || []).forEach(n => {
                const d = el("div", "nota");
                d.id = `${id}-aparte`;
                d.appendChild(el("b", "", n.marca));
                d.appendChild(txt(n.texto));
                w.appendChild(d);
            });
            s.appendChild(w);
        }
        return s;
    }

    function renderNavBtn(cls, n, label) {
        const a = link(cls, "", `#cap-${n}`);
        a.appendChild(el("small", "", label));
        a.appendChild(txt(`${n}. ${C[n - 1].titulo}`));
        return a;
    }

    function mostrarCapitulo(n) {
        const c = C[n - 1];
        cur = n;
        art.textContent = "";

        art.appendChild(el("p", "cbf-kick", `Capítulo ${n}`));
        art.appendChild(el("h2", "cbf-titulo-cap", c.titulo));

        c.parrafos.forEach(p => art.appendChild(renderParrafo(c, p)));

        art.appendChild(el(
            "p",
            "credit",
            "Texto: Confesión Bautista de Fe de 1689, 4.ª edición revisada en español, Chapel Library (2009). © Editorial Peregrino / Cristianismo Histórico, usado con permiso."
        ));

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
    }

    function sincronizarRuta() {
        const m = location.hash.match(/^#cap-(\d+)(?:-par-(\d+)(?:-(?:nota-\d+|aparte))?)?$/);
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

    // Modo Oscuro (Dark Mode)
    const btnDarkMode = document.getElementById("toggle-dark-mode");
    const iconDarkMode = document.getElementById("dark-mode-icon");
    let isDark = false;
    try {
        isDark = localStorage.getItem("cbf-dark-mode") === "true";
    } catch (e) { }

    function aplicarModoOscuro(dark) {
        isDark = dark;
        document.body.classList.toggle("dark-reader", isDark);
        if (iconDarkMode) iconDarkMode.textContent = isDark ? "☀️" : "🌙";
        try {
            localStorage.setItem("cbf-dark-mode", isDark);
        } catch (e) { }
    }

    aplicarModoOscuro(isDark);

    if (btnDarkMode) {
        btnDarkMode.onclick = () => aplicarModoOscuro(!isDark);
    }

    if (btnCapitulos) {
        btnCapitulos.onclick = () => document.body.classList.toggle("menu-capitulos-abierto");
    }
    if (scrim) {
        scrim.onclick = () => document.body.classList.remove("menu-capitulos-abierto");
    }

    window.addEventListener("hashchange", sincronizarRuta);
    sincronizarRuta();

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
});