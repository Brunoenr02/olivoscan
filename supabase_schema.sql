-- ============================================================
-- PROYECTO: OlivoScan - Detección Temprana de Plagas del Olivo
-- ARCHIVO: supabase_schema.sql
-- DESCRIPCIÓN: Script DDL de inicialización para Supabase PostgreSQL.
--              Crea tablas, triggers de perfil automático, políticas
--              de seguridad RLS y datos iniciales del catálogo fitosanitario.
-- REFERENCIA: Anexo B del Plan de Despliegue de Software
-- ============================================================

-- ============================================================
-- B1. TABLAS PRINCIPALES DEL SISTEMA
-- ============================================================

-- 1. Tabla de Perfiles de Usuario (sincronizada con auth.users)
create table if not exists public.usuarios (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '',
  zona_geografica text not null default '',
  rol text not null default 'usuario' check (rol in ('usuario', 'admin')),
  foto_url text,
  creado_en timestamptz not null default now()
);

-- 2. Tabla de Diagnósticos y Análisis Fitosanitarios
create table if not exists public.analisis (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  imagen_url text not null,
  plaga_detectada text not null,
  confianza numeric(5,2) not null default 0,
  severidad text not null default 'leve' check (severidad in ('leve', 'moderado', 'grave')),
  descripcion text,
  recomendacion text,
  plaga_corregida text,
  notas text,
  modelo_version text,
  creado_en timestamptz not null default now()
);

create index if not exists idx_analisis_usuario_creado
  on public.analisis (usuario_id, creado_en desc);

-- 3. Tabla de Notificaciones de Severidad y Alertas
create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  mensaje text not null,
  tipo text not null,
  leida boolean not null default false,
  creado_en timestamptz not null default now()
);

create index if not exists idx_notif_usuario_fecha
  on public.notificaciones (usuario_id, creado_en desc);

-- 4. Tabla del Catálogo de Plagas y Alertas Estacionales
create table if not exists public.plagas_catalogo (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  descripcion text not null,
  sintomas text not null,
  condiciones text not null,
  tratamiento_quimico text not null,
  tratamiento_organico text not null,
  imagen_referencia_url text,
  meses_riesgo text[] not null default array[]::text[]
);

-- ============================================================
-- B2. TRIGGER DE CREACIÓN AUTOMÁTICA DE PERFIL DE USUARIO
-- ============================================================

create or replace function public.crear_perfil_usuario()
returns trigger language plpgsql security definer
set search_path = '' as $$
begin
  insert into public.usuarios (id, nombre, zona_geografica, rol)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', ''),
    coalesce(new.raw_user_meta_data->>'zona_geografica', ''),
    'usuario'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_olivoscan on auth.users;
create trigger on_auth_user_created_olivoscan
  after insert on auth.users for each row
  execute function public.crear_perfil_usuario();

-- ============================================================
-- B3. SEGURIDAD DE FILA (ROW LEVEL SECURITY - RLS) Y POLÍTICAS
-- ============================================================

alter table public.usuarios enable row level security;
alter table public.analisis enable row level security;
alter table public.notificaciones enable row level security;
alter table public.plagas_catalogo enable row level security;

-- Revocación de permisos públicos inseguros
revoke all on public.usuarios from anon, authenticated;
revoke all on public.analisis from anon, authenticated;
revoke all on public.notificaciones from anon, authenticated;
revoke all on public.plagas_catalogo from anon, authenticated;

-- Concesión de privilegios mínimos necesarios para usuarios autenticados
grant usage on schema public to authenticated;
grant select on public.usuarios to authenticated;
grant update (nombre, zona_geografica) on public.usuarios to authenticated;
grant select, insert, update, delete on public.analisis to authenticated;
grant select, insert, update on public.notificaciones to authenticated;
grant select, insert, update, delete on public.plagas_catalogo to authenticated;

-- Políticas para public.usuarios
create policy usuarios_leer_propio on public.usuarios
  for select to authenticated
  using (id = (select auth.uid()));

create policy usuarios_editar_propio on public.usuarios
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Políticas para public.analisis (aislamiento estricto por usuario)
create policy analisis_leer_propios on public.analisis
  for select to authenticated
  using (usuario_id = (select auth.uid()));

create policy analisis_crear_propios on public.analisis
  for insert to authenticated
  with check (usuario_id = (select auth.uid()));

create policy analisis_editar_propios on public.analisis
  for update to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

create policy analisis_borrar_propios on public.analisis
  for delete to authenticated
  using (usuario_id = (select auth.uid()));

-- Políticas para public.notificaciones
create policy notificaciones_leer_propias on public.notificaciones
  for select to authenticated
  using (usuario_id = (select auth.uid()));

create policy notificaciones_crear_propias on public.notificaciones
  for insert to authenticated
  with check (usuario_id = (select auth.uid()));

create policy notificaciones_editar_propias on public.notificaciones
  for update to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

-- Políticas para public.plagas_catalogo (lectura autenticada, CRUD solo administradores)
create policy catalogo_leer_autenticados on public.plagas_catalogo
  for select to authenticated using (true);

create policy catalogo_crear_admin on public.plagas_catalogo
  for insert to authenticated with check (
    exists (select 1 from public.usuarios u
            where u.id = (select auth.uid()) and u.rol = 'admin')
  );

create policy catalogo_editar_admin on public.plagas_catalogo
  for update to authenticated
  using (exists (select 1 from public.usuarios u
                 where u.id = (select auth.uid()) and u.rol = 'admin'))
  with check (exists (select 1 from public.usuarios u
                      where u.id = (select auth.uid()) and u.rol = 'admin'));

create policy catalogo_eliminar_admin on public.plagas_catalogo
  for delete to authenticated using (
    exists (select 1 from public.usuarios u
            where u.id = (select auth.uid()) and u.rol = 'admin')
  );

-- ============================================================
-- B4. DATOS INICIALES (SEEDING) DEL CATÁLOGO FITOSANITARIO
-- ============================================================

insert into public.plagas_catalogo
  (nombre, descripcion, sintomas, condiciones, tratamiento_quimico, tratamiento_organico, imagen_referencia_url, meses_riesgo)
values
  (
    'Mosca del olivo',
    'Bactrocera oleae; afecta frutos y su calidad.',
    'Picaduras y galerías internas en aceitunas.',
    'Temperaturas moderadas y humedad elevada.',
    'Aplicaciones autorizadas por un profesional.',
    'Trampeo, caolín y control integrado.',
    '/images/mosca_olivo.png',
    array['Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre']
  ),
  (
    'Prays del olivo (Polilla)',
    'Prays oleae; afecta hojas, flores y frutos.',
    'Galerías en hojas y caída de flores o frutos.',
    'Primaveras suaves y verano temprano.',
    'Tratamientos autorizados según etapa y umbrales.',
    'Seguimiento con feromonas y control biológico.',
    '/images/prays_olivo.png',
    array['Abril', 'Mayo', 'Junio', 'Septiembre', 'Octubre']
  ),
  (
    'Cochinilla tiznada (Saissetia oleae)',
    'Insecto chupador que favorece negrilla.',
    'Escudos oscuros, melaza y tiznado.',
    'Copas densas y humedad ambiental.',
    'Control autorizado en larvas móviles.',
    'Poda ventilada y control biológico.',
    '/images/cochinilla_tiznada.png',
    array['Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre']
  ),
  (
    'Repilo del olivo (Spilocaea oleagina)',
    'Enfermedad fúngica asociada a defoliación.',
    'Manchas oscuras circulares y hojas caídas.',
    'Humedad elevada y temperaturas suaves.',
    'Fungicidas autorizados con supervisión.',
    'Prevención y manejo de hojas afectadas.',
    '/images/repilo_olivo.png',
    array['Febrero', 'Marzo', 'Abril', 'Octubre', 'Noviembre', 'Diciembre']
  ),
  (
    'Hoja Sana',
    'Follaje sin signos visibles de afectación.',
    'Color regular y ausencia de manchas.',
    'Manejo agronómico adecuado.',
    'No requiere tratamiento químico.',
    'Monitoreo y mantenimiento preventivo.',
    '/images/hoja_sana.png',
    array[]::text[]
  )
on conflict (nombre) do nothing;

-- ============================================================
-- B5. ASIGNACIÓN OPCIONAL DE ROL ADMINISTRADOR
-- ============================================================
-- Para dar rol de administrador a una cuenta ya registrada, sustituye
-- <CORREO_ADMIN_AUTORIZADO> por el correo electrónico del usuario y ejecuta:
--
-- update public.usuarios
-- set rol = 'admin'
-- where id = (select id from auth.users where email = 'usuario@ejemplo.com');

