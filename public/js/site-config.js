import { db } from "./firebase-config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const DEFAULTS = {
    nombre: "Iglesia Cristiana de la Gracia",
    direccion: "José Alberdi 800, Puerto Madryn, Chubut, Argentina",
    telefono: "+54 9 280 419-9888",
    whatsapp: "5492804199888",
    email: "contacto@icgpm.com",
    horarioDomingo: "Domingos 10:00 hs",
    horarioMiercoles: "Miércoles 18:00 hs",
    instagram: "https://www.instagram.com/i.c.g.p.m",
    facebook: "https://www.facebook.com/share/1AMAReKF9b/",
    youtube: "https://youtube.com/@icgpm",
    versiculoTexto: "Jehová es mi fortaleza y mi cántico, y ha sido mi salvación. Éste es mi Dios, y lo alabaré; Dios de mi padre, y lo enalteceré.",
    versiculoCita: "— Éxodo 15:2",
};

export async function loadSiteConfig() {
    let data = { ...DEFAULTS };
    try {
        const snap = await getDoc(doc(db, "config", "sitio"));
        if (snap.exists()) {
            const config = snap.data();
            for (const key of Object.keys(DEFAULTS)) {
                const value = config[key];
                if (typeof value === "string" && value.trim() !== "") {
                    data[key] = value.trim();
                }
            }
        }
    } catch (e) {
        console.warn("No se pudo cargar config del sitio, usando valores por defecto", e);
    }

    document.querySelectorAll("[data-site]").forEach((el) => {
        const key = el.getAttribute("data-site");
        if (data[key] == null) return;
        if (el.tagName === "A" && (key === "whatsapp")) {
            el.href = "https://wa.me/" + data[key];
        } else if (el.tagName === "A" && (key === "instagram" || key === "facebook" || key === "youtube")) {
            el.href = data[key];
        } else {
            el.textContent = data[key];
        }
    });

    // WhatsApp links by class
    document.querySelectorAll("a.wa-link").forEach((a) => {
        a.href = "https://wa.me/" + data.whatsapp;
    });

    return data;
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadSiteConfig);
} else {
    loadSiteConfig();
}