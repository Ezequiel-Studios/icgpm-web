// js/biblia-parser.js

// 1. Diccionario canónico de los 66 libros
const DICCIONARIO_LIBROS = {
    // Antiguo Testamento
    "gn": "Génesis", "gén": "Génesis", "génesis": "Génesis", "genesis": "Génesis",
    "ex": "Éxodo", "éx": "Éxodo", "éxodo": "Éxodo", "exodo": "Éxodo",
    "lv": "Levítico", "lev": "Levítico", "levítico": "Levítico", "levitico": "Levítico",
    "nm": "Números", "núm": "Números", "números": "Números", "num": "Números", "numeros": "Números",
    "dt": "Deuteronomio", "deut": "Deuteronomio", "deuteronomio": "Deuteronomio",
    "jos": "Josué", "josué": "Josué", "josue": "Josué",
    "jue": "Jueces", "jueces": "Jueces",
    "rt": "Rut", "rut": "Rut",
    "1 s": "1 Samuel", "1s": "1 Samuel", "1 sam": "1 Samuel", "1 samuel": "1 Samuel", "i samuel": "1 Samuel",
    "2 s": "2 Samuel", "2s": "2 Samuel", "2 sam": "2 Samuel", "2 samuel": "2 Samuel", "ii samuel": "2 Samuel",
    "1 r": "1 Reyes", "1r": "1 Reyes", "1 re": "1 Reyes", "1 reyes": "1 Reyes", "i reyes": "1 Reyes",
    "2 r": "2 Reyes", "2r": "2 Reyes", "2 re": "2 Reyes", "2 reyes": "2 Reyes", "ii reyes": "2 Reyes",
    "1 cr": "1 Crónicas", "1cr": "1 Crónicas", "1 cron": "1 Crónicas", "1 crónicas": "1 Crónicas", "1 cronicas": "1 Crónicas",
    "2 cr": "2 Crónicas", "2cr": "2 Crónicas", "2 cron": "2 Crónicas", "2 crónicas": "2 Crónicas", "2 cronicas": "2 Crónicas",
    "esd": "Esdras", "esdras": "Esdras",
    "neh": "Nehemías", "nehemías": "Nehemías", "nehemias": "Nehemías",
    "est": "Ester", "ester": "Ester",
    "job": "Job",
    "sal": "Salmos", "salmo": "Salmos", "salmos": "Salmos", "ps": "Salmos",
    "pr": "Proverbios", "prov": "Proverbios", "proverbios": "Proverbios",
    "ec": "Eclesiastés", "ecl": "Eclesiastés", "eclesiastés": "Eclesiastés", "eclesiastes": "Eclesiastés",
    "cnt": "Cantares", "cant": "Cantares", "cantares": "Cantares",
    "is": "Isaías", "isa": "Isaías", "isaías": "Isaías", "isaias": "Isaías",
    "jer": "Jeremías", "jeremías": "Jeremías", "jeremias": "Jeremías",
    "lm": "Lamentaciones", "lam": "Lamentaciones", "lamentaciones": "Lamentaciones",
    "ez": "Ezequiel", "eze": "Ezequiel", "ezequiel": "Ezequiel",
    "dn": "Daniel", "dan": "Daniel", "daniel": "Daniel",
    "os": "Oseas", "ose": "Oseas", "oseas": "Oseas",
    "jl": "Joel", "joel": "Joel",
    "am": "Amós", "amós": "Amós", "amos": "Amós",
    "abd": "Abdías", "abdías": "Abdías", "abdias": "Abdías",
    "jon": "Jonás", "jonás": "Jonás", "jonas": "Jonás",
    "mi": "Miqueas", "mic": "Miqueas", "miqueas": "Miqueas",
    "nah": "Nahúm", "nahúm": "Nahúm", "nahum": "Nahúm",
    "hab": "Habacuc", "habacuc": "Habacuc",
    "sof": "Sofonías", "sofonías": "Sofonías", "sofonias": "Sofonías",
    "hag": "Hageo", "hageo": "Hageo",
    "zc": "Zacarías", "zac": "Zacarías", "zacarías": "Zacarías", "zacarias": "Zacarías",
    "mal": "Malaquías", "malaquías": "Malaquías", "malaquias": "Malaquías",

    // Nuevo Testamento (con variantes "San" y "S.")
    "mt": "Mateo", "mat": "Mateo", "mateo": "Mateo", "san mateo": "Mateo", "s mateo": "Mateo",
    "mr": "Marcos", "mc": "Marcos", "mar": "Marcos", "marcos": "Marcos", "san marcos": "Marcos", "s marcos": "Marcos",
    "lc": "Lucas", "luc": "Lucas", "lucas": "Lucas", "san lucas": "Lucas", "s lucas": "Lucas",
    "jn": "Juan", "jhn": "Juan", "juan": "Juan", "san juan": "Juan", "s juan": "Juan",
    "hch": "Hechos", "hech": "Hechos", "hechos": "Hechos",
    "ro": "Romanos", "rom": "Romanos", "romanos": "Romanos",
    "1 co": "1 Corintios", "1co": "1 Corintios", "1 cor": "1 Corintios", "1 corintios": "1 Corintios", "i corintios": "1 Corintios",
    "2 co": "2 Corintios", "2co": "2 Corintios", "2 cor": "2 Corintios", "2 corintios": "2 Corintios", "ii corintios": "2 Corintios",
    "gá": "Gálatas", "ga": "Gálatas", "gal": "Gálatas", "gálatas": "Gálatas", "galatas": "Gálatas",
    "ef": "Efesios", "efe": "Efesios", "efesios": "Efesios",
    "fil": "Filipenses", "flp": "Filipenses", "filipenses": "Filipenses",
    "col": "Colosenses", "colosenses": "Colosenses",
    "1 ts": "1 Tesalonicenses", "1ts": "1 Tesalonicenses", "1 tes": "1 Tesalonicenses", "1 tesalonicenses": "1 Tesalonicenses",
    "2 ts": "2 Tesalonicenses", "2ts": "2 Tesalonicenses", "2 tes": "2 Tesalonicenses", "2 tesalonicenses": "2 Tesalonicenses",
    "1 ti": "1 Timoteo", "1ti": "1 Timoteo", "1 tim": "1 Timoteo", "1 timoteo": "1 Timoteo", "i timoteo": "1 Timoteo",
    "2 ti": "2 Timoteo", "2ti": "2 Timoteo", "2 tim": "2 Timoteo", "2 timoteo": "2 Timoteo", "ii timoteo": "2 Timoteo",
    "tit": "Tito", "tito": "Tito",
    "flm": "Filemón", "filemón": "Filemón", "filemon": "Filemón",
    "he": "Hebreos", "heb": "Hebreos", "hebreos": "Hebreos",
    "stg": "Santiago", "sant": "Santiago", "santiago": "Santiago",
    "1 p": "1 Pedro", "1p": "1 Pedro", "1 pe": "1 Pedro", "1 pedro": "1 Pedro", "i pedro": "1 Pedro",
    "2 p": "2 Pedro", "2p": "2 Pedro", "2 pe": "2 Pedro", "2 pedro": "2 Pedro", "ii pedro": "2 Pedro",
    "1 jn": "1 Juan", "1jn": "1 Juan", "1 juan": "1 Juan", "i juan": "1 Juan",
    "2 jn": "2 Juan", "2jn": "2 Juan", "2 juan": "2 Juan", "ii juan": "2 Juan",
    "3 jn": "3 Juan", "3jn": "3 Juan", "3 juan": "3 Juan", "iii juan": "3 Juan",
    "jud": "Judas", "judas": "Judas",
    "ap": "Apocalipsis", "apoc": "Apocalipsis", "apocalipsis": "Apocalipsis"
};

const LIBROS_UN_CAPITULO = new Set([
    "Abdías", "Filemón", "2 Juan", "3 Juan", "Judas"
]);

function normalizarClave(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\./g, "")
        .trim();
}

// 2. Carga y mapeo flexible del archivo data/es_rvr1960.json
let bibliaMap = null;
let promesaCargaBiblia = null;

function indexarLibroEnMapa(nombreOriginal, libroObj) {
    const clave = normalizarClave(nombreOriginal);
    bibliaMap.set(clave, libroObj);

    // Permite buscar "lucas" aunque el JSON traiga "San Lucas" o "S. Lucas"
    const sinPrefijo = clave
        .replace(/^(el\s+libro\s+de\s+|evangelio\s+segun\s+|santo\s+|san\s+|s\s+)/i, "")
        .trim();

    if (sinPrefijo && sinPrefijo !== clave) {
        bibliaMap.set(sinPrefijo, libroObj);
    }
}

function iniciarCargaBiblia() {
    if (promesaCargaBiblia) return promesaCargaBiblia;

    promesaCargaBiblia = fetch("data/es_rvr1960.json")
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status} al cargar data/es_rvr1960.json`);
            return res.text();
        })
        .then(texto => {
            if (texto.charCodeAt(0) === 0xFEFF) {
                texto = texto.slice(1);
            }
            const data = JSON.parse(texto);
            bibliaMap = new Map();
            data.forEach(libro => {
                indexarLibroEnMapa(libro.name, libro);
            });
            return bibliaMap;
        })
        .catch(err => {
            console.error("Error al cargar data/es_rvr1960.json:", err);
            throw err;
        });

    return promesaCargaBiblia;
}

iniciarCargaBiblia();

// 3. Parser de texto de referencias
function parsearReferencias(texto) {
    if (!texto || typeof texto !== "string") return [];

    let limpio = texto
        .replace(/\bss\b\.?/gi, "")          // Limpia "ss." o "ss" (siguientes)
        .replace(/\betc\b\.?/gi, "")         // Limpia "etc."
        .replace(/con\s+vv?\.\s*[\d\-,]+/gi, "")
        .replace(/\[.*?\]|\(.*?\)/g, "")
        .replace(/[–—]/g, "-")
        .trim();

    if (limpio.endsWith(".")) {
        limpio = limpio.slice(0, -1).trim();
    }

    const resultados = [];
    const partes = limpio.split(";").map(p => p.trim()).filter(Boolean);

    let ultimoLibro = null;
    let ultimoCapitulo = null;

    for (let parte of partes) {
        let subCita = parte.replace(/(\d+)[a-z]\b/gi, "$1").trim();
        const matchLibro = subCita.match(/^([1-3]?\s*[A-Za-záéíóúÁÉÍÓÚ]+)\.?\s*(.*)$/);
        let libroActual = null;
        let resto = subCita;

        if (matchLibro) {
            const clave = normalizarClave(matchLibro[1]);
            if (DICCIONARIO_LIBROS[clave]) {
                libroActual = DICCIONARIO_LIBROS[clave];
                ultimoLibro = libroActual;
                resto = matchLibro[2].trim();
            }
        }

        if (!libroActual) {
            libroActual = ultimoLibro;
        }

        if (!libroActual) continue;

        if (LIBROS_UN_CAPITULO.has(libroActual)) {
            ultimoCapitulo = 1;
            const subpartes = resto.split(",").map(s => s.trim()).filter(Boolean);
            for (const sp of subpartes) {
                if (sp.includes("-")) {
                    const [vIni, vFin] = sp.split("-").map(n => parseInt(n, 10));
                    if (!isNaN(vIni) && !isNaN(vFin)) {
                        resultados.push({ libro: libroActual, capIni: 1, versIni: vIni, capFin: 1, versFin: vFin });
                    }
                } else {
                    const v = parseInt(sp, 10);
                    if (!isNaN(v)) {
                        resultados.push({ libro: libroActual, capIni: 1, versIni: v, capFin: 1, versFin: v });
                    }
                }
            }
            continue;
        }

        const matchRangoCruza = resto.match(/^(\d+):(\d+)\s*-\s*(\d+):(\d+)$/);
        if (matchRangoCruza) {
            const cIni = parseInt(matchRangoCruza[1], 10);
            const vIni = parseInt(matchRangoCruza[2], 10);
            const cFin = parseInt(matchRangoCruza[3], 10);
            const vFin = parseInt(matchRangoCruza[4], 10);
            ultimoCapitulo = cFin;
            resultados.push({ libro: libroActual, capIni: cIni, versIni: vIni, capFin: cFin, versFin: vFin });
            continue;
        }

        const matchCapCompleto = resto.match(/^(\d+)$/);
        if (matchCapCompleto) {
            const cap = parseInt(matchCapCompleto[1], 10);
            ultimoCapitulo = cap;
            resultados.push({ libro: libroActual, capIni: cap, versIni: null, capFin: cap, versFin: null });
            continue;
        }

        const subpartes = resto.split(",").map(s => s.trim()).filter(Boolean);
        for (const sp of subpartes) {
            const matchCapVers = sp.match(/^(\d+):([\d\-]+)$/);
            if (matchCapVers) {
                const cap = parseInt(matchCapVers[1], 10);
                ultimoCapitulo = cap;
                const vStr = matchCapVers[2];
                if (vStr.includes("-")) {
                    const [vIni, vFin] = vStr.split("-").map(n => parseInt(n, 10));
                    resultados.push({ libro: libroActual, capIni: cap, versIni: vIni, capFin: cap, versFin: vFin });
                } else {
                    const v = parseInt(vStr, 10);
                    resultados.push({ libro: libroActual, capIni: cap, versIni: v, capFin: cap, versFin: v });
                }
            } else {
                if (ultimoCapitulo === null) continue;
                if (sp.includes("-")) {
                    const [vIni, vFin] = sp.split("-").map(n => parseInt(n, 10));
                    resultados.push({ libro: libroActual, capIni: ultimoCapitulo, versIni: vIni, capFin: ultimoCapitulo, versFin: vFin });
                } else {
                    const v = parseInt(sp, 10);
                    if (!isNaN(v)) {
                        resultados.push({ libro: libroActual, capIni: ultimoCapitulo, versIni: v, capFin: ultimoCapitulo, versFin: v });
                    }
                }
            }
        }
    }

    return resultados;
}

// 4. Extracción de textos desde bibliaMap con fallback
function obtenerVersiculos(refs) {
    if (!bibliaMap) return [];
    const resultado = [];

    for (const ref of refs) {
        const claveLibro = normalizarClave(ref.libro);
        let libroData = bibliaMap.get(claveLibro);

        // Fallback de búsqueda si el nombre difiere ligeramente
        if (!libroData) {
            for (const [k, obj] of bibliaMap.entries()) {
                if (k.endsWith(claveLibro) || k.includes(claveLibro)) {
                    libroData = obj;
                    bibliaMap.set(claveLibro, obj);
                    break;
                }
            }
        }

        if (!libroData) {
            console.warn(`[Biblia] Libro no encontrado: "${ref.libro}"`);
            resultado.push({ referencia: `${ref.libro} ${ref.capIni}:${ref.versIni || 1}`, texto: "[versículo no encontrado]" });
            continue;
        }

        const cIni = ref.capIni;
        const cFin = ref.capFin || cIni;

        for (let cap = cIni; cap <= cFin; cap++) {
            const capIndex = cap - 1;
            const versiculosCap = libroData.chapters[capIndex];

            if (!versiculosCap) {
                console.warn(`[Biblia] Capítulo no encontrado: ${libroData.name} ${cap}`);
                resultado.push({ referencia: `${libroData.name} ${cap}`, texto: "[versículo no encontrado]" });
                continue;
            }

            if (ref.versIni === null) {
                versiculosCap.forEach((textoVers, idx) => {
                    resultado.push({ referencia: `${libroData.name} ${cap}:${idx + 1}`, texto: textoVers });
                });
                continue;
            }

            const vDesde = (cap === cIni) ? ref.versIni : 1;
            const vHasta = (cap === cFin) ? (ref.versFin || ref.versIni) : versiculosCap.length;

            for (let v = vDesde; v <= vHasta; v++) {
                const vIndex = v - 1;
                const textoVers = versiculosCap[vIndex];
                if (textoVers !== undefined) {
                    resultado.push({ referencia: `${libroData.name} ${cap}:${v}`, texto: textoVers });
                } else {
                    console.warn(`[Biblia] Versículo no encontrado: ${libroData.name} ${cap}:${v}`);
                    resultado.push({ referencia: `${libroData.name} ${cap}:${v}`, texto: "[versículo no encontrado]" });
                }
            }
        }
    }

    return resultado;
}

// 5. Extracción segura del texto de la nota (sin romper libros numerados)
function extraerTextoNotaSeguro(elemNota) {
    if (!elemNota) return "";
    const clon = elemNota.cloneNode(true);
    const etiquetaB = clon.querySelector("b");
    if (etiquetaB) etiquetaB.remove(); // Remueve el "1." o "5." sin tocar "2 Ti." o "1 Co."
    return clon.textContent.trim();
}

// 6. Gestión del Modal accesible con animación
let elementoDisparador = null;

function cerrarModalVersiculos() {
    const modal = document.getElementById("modal-versiculo");
    if (!modal || modal.classList.contains("hidden")) return;

    modal.classList.add("cerrando");

    setTimeout(() => {
        modal.classList.add("hidden");
        modal.classList.remove("cerrando");
        document.body.classList.remove("modal-abierto");

        if (elementoDisparador && typeof elementoDisparador.focus === "function") {
            elementoDisparador.focus();
        }
    }, 200);
}

async function abrirModalConDatos(titulo, gruposNotas, disparador) {
    const modal = document.getElementById("modal-versiculo");
    const modalTitulo = document.getElementById("modal-cita-titulo");
    const modalTexto = document.getElementById("modal-texto-contenido");

    if (!modal || !modalTitulo || !modalTexto) return;

    elementoDisparador = disparador;
    modalTitulo.textContent = titulo;
    modalTexto.innerHTML = '<p style="color: #4b5563; font-style: italic; padding: 1rem 0;">Cargando versículos...</p>';

    modal.classList.remove("cerrando");
    modal.classList.remove("hidden");
    document.body.classList.add("modal-abierto");

    const btnCerrar = document.getElementById("modal-cerrar-btn");
    if (btnCerrar) btnCerrar.focus();

    if (!bibliaMap) {
        try {
            await iniciarCargaBiblia();
        } catch (e) {
            modalTexto.innerHTML = '<p style="color: #991b1b; padding: 1rem 0;">Error al cargar el archivo de la Biblia local (data/es_rvr1960.json).</p>';
            return;
        }
    }

    modalTexto.innerHTML = "";

    gruposNotas.forEach(grupo => {
        const contenedorGrupo = document.createElement("div");
        contenedorGrupo.style.marginBottom = "1.5rem";

        if (grupo.subtitulo) {
            const h4 = document.createElement("h4");
            h4.style.cssText = "font-weight: 700; color: #831843; font-size: 0.95rem; margin-bottom: 0.5rem; text-transform: uppercase; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.25rem;";
            h4.textContent = grupo.subtitulo;
            contenedorGrupo.appendChild(h4);
        }

        const refs = parsearReferencias(grupo.textoCita);
        const versiculos = obtenerVersiculos(refs);

        if (versiculos.length === 0) {
            const pVacio = document.createElement("p");
            pVacio.style.cssText = "color: #374151; font-size: 0.95rem;";
            pVacio.textContent = grupo.textoCita;
            contenedorGrupo.appendChild(pVacio);
        } else {
            versiculos.forEach(v => {
                const p = document.createElement("p");
                p.style.cssText = "color: #111827; line-height: 1.6; font-size: 1rem; margin-bottom: 0.5rem;";

                const strong = document.createElement("strong");
                strong.style.cssText = "font-weight: 700; color: #1f2937; margin-right: 0.4rem;";
                strong.textContent = v.referencia;

                p.appendChild(strong);
                p.appendChild(document.createTextNode(v.texto));
                contenedorGrupo.appendChild(p);
            });
        }

        modalTexto.appendChild(contenedorGrupo);
    });
}

// 7. Delegación global de eventos
document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modal-versiculo");
    const modalCerrar = document.getElementById("modal-cerrar-btn");

    if (modalCerrar) {
        modalCerrar.onclick = cerrarModalVersiculos;
    }

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) cerrarModalVersiculos();
        });
    }

    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") cerrarModalVersiculos();
    });

    document.addEventListener("click", (e) => {
        // Clic en superíndice
        const enlaceSup = e.target.closest("sup a");
        if (enlaceSup) {
            const hash = enlaceSup.getAttribute("href") || "";
            if (hash.startsWith("#cap-")) {
                const targetId = hash.slice(1);
                const elemNota = document.getElementById(targetId);
                if (elemNota) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    const m = targetId.match(/^cap-(\d+)-par-(\d+)-nota-(\d+)$/);
                    const titulo = m ? `Cap. ${m[1]}, Párrafo ${m[2]}, Nota ${m[3]}` : (enlaceSup.title || "Referencia");
                    const textoCita = extraerTextoNotaSeguro(elemNota);
                    const subtitulo = elemNota.textContent.replace(/^(\d+\.)([^\s])/, "$1 $2").trim();
                    abrirModalConDatos(titulo, [{ subtitulo, textoCita }], enlaceSup);
                    return;
                }
            }
        }

        // Clic en la nota al pie
        const elemNotaPie = e.target.closest(".nota");
        if (elemNotaPie && elemNotaPie.id && elemNotaPie.id.startsWith("cap-")) {
            e.preventDefault();
            e.stopImmediatePropagation();
            const m = elemNotaPie.id.match(/^cap-(\d+)-par-(\d+)-nota-(\d+)$/);
            const titulo = m ? `Cap. ${m[1]}, Párrafo ${m[2]}, Nota ${m[3]}` : "Referencia";
            const textoCita = extraerTextoNotaSeguro(elemNotaPie);
            const subtitulo = elemNotaPie.textContent.replace(/^(\d+\.)([^\s])/, "$1 $2").trim();
            abrirModalConDatos(titulo, [{ subtitulo, textoCita }], elemNotaPie);
            return;
        }

        // Clic en el número de párrafo
        const numParrafo = e.target.closest("a.num");
        if (numParrafo) {
            const seccion = numParrafo.closest("section.par");
            if (seccion) {
                const notasEnParrafo = seccion.querySelectorAll(".notas .nota");
                if (notasEnParrafo.length > 0) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    const m = seccion.id.match(/^cap-(\d+)-par-(\d+)$/);
                    const titulo = m ? `Cap. ${m[1]}, Párrafo ${m[2]} — Todas las notas` : "Referencias del Párrafo";

                    const grupos = [];
                    notasEnParrafo.forEach(nElem => {
                        grupos.push({
                            subtitulo: nElem.textContent.replace(/^(\d+\.)([^\s])/, "$1 $2").trim(),
                            textoCita: extraerTextoNotaSeguro(nElem)
                        });
                    });

                    abrirModalConDatos(titulo, grupos, numParrafo);
                }
            }
        }
    }, true);
});