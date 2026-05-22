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

-- 2. POLITICAS DE SEGURIDAD (RLS)
-- Permitir que cualquier usuario autenticado lea los perfiles de otros si es necesario,
-- o restringir para que solo lean su propio perfil. Para OlivoScan, cada agricultor
-- lee y actualiza únicamente su propia información.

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
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
