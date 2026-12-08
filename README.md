# Delta Salud Consultora — sitio estático

Deploy: repo conectado a Vercel (Framework preset: Other, sin build command). Cada push a `main` se publica.

## Reseñas (Google Sheets)

- `/opinar`: formulario para mandar a quienes ya hicieron el trámite o un taller.
- La home muestra solo las reseñas **aprobadas** (sección "Opiniones").

Configuración (una sola vez, desde la cuenta de Google de Delta Salud):
1. Crear una planilla vacía en Google Drive (por ejemplo "Delta Salud - Reseñas web").
2. Extensiones → Apps Script → pegar `google-apps-script/Code.gs` → Guardar.
3. Implementar → Nueva implementación → Aplicación web. Ejecutar como: Yo. Acceso: Cualquier usuario. Autorizar.
4. Copiar la URL que termina en `/exec` en `config.js` (`sheetUrl`) y hacer push a `main`.

La hoja "Reseñas" y sus encabezados se crean solos con la primera opinión.
Moderación: tildar la columna "Aprobada" en las que se quieran publicar.
