# Delta Salud Consultora — sitio estático

Deploy: repo conectado a Vercel (Framework preset: Other, sin build command). Cada push a `main` se publica.

## Reseñas (Supabase)

- `/opinar` — formulario para mandar a quienes ya hicieron el trámite o un taller.
- La home muestra solo las reseñas **aprobadas** (sección "Opiniones").

Configuración (una sola vez):
1. Crear un proyecto en supabase.com.
2. SQL Editor → pegar y correr `supabase/resenas.sql`.
3. Project Settings → API → copiar `Project URL` y `anon public key` en `config.js`.
4. Push a `main`.

Moderación: Table Editor → `resenas` → tildar `aprobada` en las que se quieran publicar.
