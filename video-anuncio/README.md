# Video Anuncio Oficial - ICGPM (18s Vertical)

Proyecto de video animado con código utilizando **Remotion** (React + CSS Motion Graphics).

## 📁 Archivo de Video Generado
El video final renderizado en MP4 ya está listo en:
`video-anuncio/out/video-anuncio-icgpm.mp4`

* **Resolución:** 1080 x 1920 (9:16 Vertical para Reels, TikTok y Estados de WhatsApp)
* **Duración:** 18 segundos (540 frames a 30 FPS)
* **Estilo:** Motion Graphics UI 3D, tipografía cinética, visualizador de audio reactivo y mockup de smartphone interactivo.

---

## 🚀 Comandos Rápidos

Desde la carpeta `video-anuncio`:

### 1. Ver el video en el reproductor interactivo en vivo:
```bash
npm start
```
Se abrirá automáticamente en tu navegador (`http://localhost:3000`) una interfaz como After Effects / Premiere donde podés:
* Darle **Play** y **Pausa**.
* Mover la barra de tiempo frame a frame.
* Cambiar textos, colores o animaciones en tiempo real en los archivos de `src/components/`.

### 2. Volver a renderizar el video a MP4:
```bash
npm run build
```

---

## 🎨 Estructura de Escenas (`src/components/`)
* **`Background.tsx`:** Luces ambientales y destellos que cambian de color según el tono de cada escena.
* **`Scene1Hook.tsx`:** [0s - 3.5s] El gancho cinematográfico (*"El culto termina... la conexión SIGUE"*).
* **`Scene2Web.tsx`:** [3.5s - 8.5s] Celular 3D flotante navegando la web y tarjetas de Biblia/Horarios.
* **`Scene3Radio.tsx`:** [8.5s - 13.5s] Vinilo giratorio con el logo y barras ecualizadoras de la radio en vivo 24hs.
* **`Scene4Cta.tsx`:** [13.5s - 18s] Cierre con logo iluminado, animación de tipeo en el buscador (`icgpm-oficial.web.app`) y llamado a la acción.
