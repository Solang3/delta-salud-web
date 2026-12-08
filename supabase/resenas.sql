-- Reseñas de Delta Salud
-- Correr una vez en Supabase → SQL Editor.
-- Cualquiera puede ENVIAR una reseña (queda sin aprobar).
-- La web solo puede LEER las aprobadas. Nadie puede editar ni borrar desde la web.

create table if not exists public.resenas (
  id              uuid primary key default gen_random_uuid(),
  creado          timestamptz not null default now(),
  nombre          text not null check (char_length(nombre) between 2 and 40),
  localidad       text check (localidad is null or char_length(localidad) <= 40),
  servicio        text not null check (servicio in ('reprocann','renovacion','taller','otro')),
  estrellas       smallint not null check (estrellas between 1 and 5),
  comentario      text not null check (char_length(comentario) between 20 and 600),
  acepta_publicar boolean not null check (acepta_publicar),
  aprobada        boolean not null default false
);

alter table public.resenas enable row level security;

-- Enviar: solo se pueden crear reseñas sin aprobar.
drop policy if exists "enviar resena" on public.resenas;
create policy "enviar resena" on public.resenas
  for insert to anon
  with check (aprobada = false);

-- Leer: solo las aprobadas.
drop policy if exists "leer aprobadas" on public.resenas;
create policy "leer aprobadas" on public.resenas
  for select to anon
  using (aprobada = true);

-- Sin políticas de update/delete: desde la web no se puede modificar nada.
-- Para aprobar: Table Editor → resenas → tildar "aprobada".

create index if not exists resenas_aprobadas_idx on public.resenas (creado desc) where aprobada;
