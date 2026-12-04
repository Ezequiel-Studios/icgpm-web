/**
 * Banner de prédica nueva - ICGPM
 * Detecta la prédica más reciente en Firestore y, si es distinta a la ya vista,
 * muestra un banner no intrusivo con enlace para escucharla.
 */
import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const KEY = "icgpm-last-sermon";

function esc(s) {
    if (s == null) return "";
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function showBanner(p, id) {
    if (document.getElementById("new-sermon-banner")) return;
    const bar = document.createElement("div");
    bar.id = "new-sermon-banner";
    bar.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9997;max-width:92vw;width:420px;background:#7f1d1d;color:#fff;border-radius:16px;box-shadow:0 15px 40px -10px rgba(0,0,0,.5);padding:14px 16px;display:flex;align-items:center;gap:12px;font-family:system-ui,-apple-system,sans-serif;";
    bar.innerHTML =
        '<div style="flex:1;min-width:0;">' +
        '<div style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#fca5a5;font-weight:700;">Nueva prédica</div>' +
        '<div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(p.titulo) + '</div>' +
        '<div style="font-size:12px;color:#fecaca;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(p.pasaje || "") + ' · ' + esc(p.serieTitulo || "") + '</div>' +
        '</div>' +
        '<a href="predicas.html#predica-' + esc(id) + '" style="background:#fff;color:#7f1d1d;font-weight:800;font-size:12px;padding:8px 12px;border-radius:10px;text-decoration:none;white-space:nowrap;">Escuchar</a>' +
        '<button type="button" aria-label="Cerrar aviso" style="background:transparent;border:none;color:#fca5a5;font-size:18px;cursor:pointer;line-height:1;">×</button>';
    document.body.appendChild(bar);
    bar.querySelector("button").addEventListener("click", () => bar.remove());
}

async function init() {
    try {
        const snap = await getDocs(collection(db, "series"));
        const series = snap.docs.map(d => ({ id: d.id, ...d.data() }));

        let latest = null;
        series.forEach(s => {
            (s.predicas || []).forEach(p => {
                if (!latest) {
                    latest = { ...p, serieId: s.id, serieTitulo: s.titulo };
                    return;
                }
                if ((p.fecha || "") > (latest.fecha || "")) {
                    latest = { ...p, serieId: s.id, serieTitulo: s.titulo };
                }
            });
        });

        if (!latest || latest.numero == null) return;

        const id = `${latest.serieId}-${latest.numero}`;
        let seen = null;
        try { seen = localStorage.getItem(KEY); } catch (e) { }

        // Mostrar el banner también en la primera visita (seen === null):
        // antes se guardaba el id y se salía sin mostrar nada, justo a quien
        // más le sirve enterarse de la prédica nueva.
        if (seen === id) return;

        try { localStorage.setItem(KEY, id); } catch (e) { }
        showBanner(latest, id);
    } catch (e) {
        console.warn("No se pudo verificar prédica nueva:", e);
    }
}

document.addEventListener("DOMContentLoaded", init);