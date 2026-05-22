-- ============================================================
-- SCRIPT: supabase_schema.sql
-- DESCRIPCION: Definicion de tablas, triggers y RLS para OlivoScan
-- SPRINT: 1
-- RF: RF-009, RF-010
-- ============================================================

-- Habilitar extensiones si es necesario (generalmente ya estan habilitadas en Supabase)
-- create extension if not exists "uuid-ossp";

-- 1. CREACION DE LA TABLA DE USUARIOS
-- Almacena perfiles publicos adicionales para las cuentas de auth.users
create table if not exists public.usuarios (
  id uuid references auth.users on delete cascade primary key,
  nombre text,
  email text,
  foto_url text,
  zona_geografica text,
  creado_en timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar Seguridad de Nivel de Fila (RLS)
alter table public.usuarios enable row level security;

-- Politicas de seguridad (RLS)
drop policy if exists "Los usuarios pueden ver su propio perfil." on public.usuarios;
drop policy if exists "Los usuarios pueden actualizar su propio perfil." on public.usuarios;

-- Politica para permitir que los usuarios lean su propio perfil
create policy "Los usuarios pueden ver su propio perfil."
  on public.usuarios for select
  using (auth.uid() = id);

-- Politica para permitir que los usuarios actualicen su propio perfil
create policy "Los usuarios pueden actualizar su propio perfil."
  on public.usuarios for update
  using (auth.uid() = id);

-- 3. TRIGGER PARA CREACION AUTOMATICA DE PERFIL
-- Esta funcion se ejecuta automaticamente cuando se registra una nueva cuenta en auth.users
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.usuarios (id, nombre, email, foto_url, zona_geografica)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'foto_url', ''),
    coalesce(new.raw_user_meta_data->>'zona_geografica', '')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger asociado a la tabla de auth.users que ejecuta la funcion anterior despues de un INSERT
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. CREACION DE LA TABLA DE ANALISIS
-- Almacena el registro de cada diagnóstico realizado por los usuarios
create table if not exists public.analisis (
  id uuid default gen_random_uuid() primary key,
  usuario_id uuid references public.usuarios(id) on delete cascade not null,
  imagen_url text not null,
  plaga_detectada text not null,
  confianza numeric not null,
  severidad text check (severidad in ('leve', 'moderado', 'grave')) not null,
  descripcion text,
  recomendacion text,
  plaga_corregida text,
  notas text,
  modelo_version text not null,
  creado_en timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar RLS en la tabla analisis
alter table public.analisis enable row level security;

-- Politicas de seguridad (RLS) para analisis
drop policy if exists "Los usuarios pueden ver sus propios analisis." on public.analisis;
drop policy if exists "Los usuarios pueden insertar sus propios analisis." on public.analisis;
drop policy if exists "Los usuarios pueden actualizar sus propios analisis." on public.analisis;

-- Politica para permitir que los usuarios vean sus propios analisis
create policy "Los usuarios pueden ver sus propios analisis."
  on public.analisis for select
  using (auth.uid() = usuario_id);

-- Politica para permitir que los usuarios inserten sus propios analisis
create policy "Los usuarios pueden insertar sus propios analisis."
  on public.analisis for insert
  with check (auth.uid() = usuario_id);

-- Politica para permitir que los usuarios actualicen sus propios analisis (para notas y correcciones)
create policy "Los usuarios pueden actualizar sus propios analisis."
  on public.analisis for update
  using (auth.uid() = usuario_id);

-- 5. CREACION DE LA TABLA DE CATALOGO DE PLAGAS
-- Almacena la informacion tecnica y educativa de las plagas y enfermedades comunes
create table if not exists public.plagas_catalogo (
  id uuid default gen_random_uuid() primary key,
  nombre text not null unique,
  descripcion text not null,
  sintomas text not null,
  condiciones text not null,
  tratamiento_quimico text not null,
  tratamiento_organico text not null,
  imagen_referencia_url text,
  meses_riesgo text[] not null,
  creado_en timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar RLS en plagas_catalogo
alter table public.plagas_catalogo enable row level security;

-- Politicas para plagas_catalogo
drop policy if exists "Cualquier usuario autenticado puede ver el catalogo." on public.plagas_catalogo;
create policy "Cualquier usuario autenticado puede ver el catalogo."
  on public.plagas_catalogo for select
  using (auth.role() = 'authenticated');

drop policy if exists "Cualquier usuario autenticado puede insertar en el catalogo." on public.plagas_catalogo;
create policy "Cualquier usuario autenticado puede insertar en el catalogo."
  on public.plagas_catalogo for insert
  with check (auth.role() = 'authenticated');


-- 6. CREACION DE LA TABLA DE NOTIFICACIONES
-- Almacena las alertas y avisos del sistema para cada agricultor
create table if not exists public.notificaciones (
  id uuid default gen_random_uuid() primary key,
  usuario_id uuid references public.usuarios(id) on delete cascade not null,
  mensaje text not null,
  tipo text check (tipo in ('alerta', 'analisis_completo')) not null,
  leida boolean default false not null,
  creado_en timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habilitar RLS en notificaciones
alter table public.notificaciones enable row level security;

-- Politicas para notificaciones
drop policy if exists "Los usuarios pueden ver sus propias notificaciones." on public.notificaciones;
drop policy if exists "Los usuarios pueden actualizar sus propias notificaciones." on public.notificaciones;
drop policy if exists "Los usuarios pueden insertar sus propias notificaciones." on public.notificaciones;

create policy "Los usuarios pueden ver sus propias notificaciones."
  on public.notificaciones for select
  using (auth.uid() = usuario_id);

create policy "Los usuarios pueden actualizar sus propias notificaciones."
  on public.notificaciones for update
  using (auth.uid() = usuario_id);

create policy "Los usuarios pueden insertar sus propias notificaciones."
  on public.notificaciones for insert
  with check (auth.uid() = usuario_id);

