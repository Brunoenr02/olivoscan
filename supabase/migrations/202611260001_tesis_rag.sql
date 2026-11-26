begin;

alter table public.usuarios drop constraint if exists usuarios_rol_check;
alter table public.usuarios add constraint usuarios_rol_check check (rol in ('usuario', 'agronomo', 'admin'));

alter table public.analisis drop constraint if exists analisis_severidad_check;
alter table public.analisis
  add constraint analisis_severidad_check
  check (severidad in ('leve', 'moderado', 'grave', 'no_aplica', 'no_evaluable'));

alter table public.analisis
  add column if not exists estado text not null default 'sospecha'
    check (estado in ('sano', 'sospecha', 'no_concluyente', 'no_olivo', 'error')),
  add column if not exists observaciones jsonb not null default '[]'::jsonb,
  add column if not exists hipotesis jsonb not null default '[]'::jsonb,
  add column if not exists limitaciones jsonb not null default '[]'::jsonb,
  add column if not exists recomendaciones_no_quimicas jsonb not null default '[]'::jsonb,
  add column if not exists requiere_revision_agronomica boolean not null default false,
  add column if not exists prompt_version text,
  add column if not exists unidad_agricola_id text;

create table if not exists public.documentos_oficiales (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  entidad text not null check (entidad in ('SENASA', 'INIA', 'MIDAGRI', 'GOBIERNO_REGIONAL', 'OTRA_OFICIAL')),
  url_oficial text not null,
  version text,
  fecha_emision date,
  fecha_consulta date not null default current_date,
  hash_sha256 text not null,
  ruta_privada text,
  vigencia text not null default 'por_verificar' check (vigencia in ('vigente', 'por_verificar', 'sustituido', 'derogado')),
  estado text not null default 'borrador' check (estado in ('borrador', 'revisado', 'activo', 'sustituido', 'archivado')),
  revisor_id uuid references public.usuarios(id),
  motivo_estado text,
  creado_por uuid not null references public.usuarios(id),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  unique (hash_sha256)
);

create table if not exists public.documentos_fragmentos (
  id uuid primary key default gen_random_uuid(),
  documento_id uuid not null references public.documentos_oficiales(id) on delete restrict,
  seccion text,
  pagina_inicio integer check (pagina_inicio is null or pagina_inicio > 0),
  pagina_fin integer check (pagina_fin is null or pagina_fin >= pagina_inicio),
  texto text not null check (char_length(texto) between 20 and 12000),
  etiquetas text[] not null default array[]::text[],
  search_vector tsvector generated always as (to_tsvector('spanish', coalesce(texto, ''))) stored,
  creado_en timestamptz not null default now()
);

create index if not exists idx_fragmentos_documento on public.documentos_fragmentos(documento_id);
create index if not exists idx_fragmentos_busqueda on public.documentos_fragmentos using gin(search_vector);
create index if not exists idx_fragmentos_etiquetas on public.documentos_fragmentos using gin(etiquetas);

create table if not exists public.fuentes_analisis (
  analisis_id uuid not null references public.analisis(id) on delete cascade,
  fragmento_id uuid not null references public.documentos_fragmentos(id) on delete restrict,
  creado_en timestamptz not null default now(),
  primary key (analisis_id, fragmento_id)
);

create table if not exists public.validaciones_agronomicas (
  id uuid primary key default gen_random_uuid(),
  analisis_id uuid not null references public.analisis(id) on delete cascade,
  experto_id uuid not null references public.usuarios(id),
  etiqueta_validada text,
  observaciones text,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'validado', 'rechazado')),
  creado_en timestamptz not null default now()
);

create table if not exists public.enlaces_compartidos (
  id uuid primary key default gen_random_uuid(),
  analisis_id uuid not null references public.analisis(id) on delete cascade,
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  token_hash text not null unique,
  expira_en timestamptz not null,
  revocado_en timestamptz,
  creado_en timestamptz not null default now()
);

create table if not exists public.auditoria (
  id bigint generated always as identity primary key,
  actor_id uuid references public.usuarios(id),
  accion text not null,
  recurso text not null,
  recurso_id text,
  detalles jsonb not null default '{}'::jsonb,
  creado_en timestamptz not null default now()
);

alter table public.documentos_oficiales enable row level security;
alter table public.documentos_fragmentos enable row level security;
alter table public.fuentes_analisis enable row level security;
alter table public.validaciones_agronomicas enable row level security;
alter table public.enlaces_compartidos enable row level security;
alter table public.auditoria enable row level security;

revoke all on public.documentos_oficiales, public.documentos_fragmentos, public.fuentes_analisis,
  public.validaciones_agronomicas, public.enlaces_compartidos, public.auditoria from anon, authenticated;
grant select on public.documentos_oficiales, public.documentos_fragmentos to authenticated;
grant select, insert, delete on public.fuentes_analisis to authenticated;
grant select, insert, update on public.validaciones_agronomicas to authenticated;
grant select, insert, update on public.enlaces_compartidos to authenticated;
grant select, insert, update, delete on public.documentos_oficiales, public.documentos_fragmentos to authenticated;
grant select, insert on public.auditoria to authenticated;

create policy documentos_leer_activos on public.documentos_oficiales for select to authenticated
  using ((estado = 'activo' and vigencia = 'vigente') or exists (
    select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'
  ));
create policy documentos_admin_insertar on public.documentos_oficiales for insert to authenticated
  with check (creado_por = auth.uid() and exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));
create policy documentos_admin_actualizar on public.documentos_oficiales for update to authenticated
  using (exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'))
  with check (exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));
create policy documentos_admin_eliminar on public.documentos_oficiales for delete to authenticated
  using (exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));

create policy fragmentos_leer_aprobados on public.documentos_fragmentos for select to authenticated
  using (exists (select 1 from public.documentos_oficiales d where d.id = documento_id and d.estado = 'activo' and d.vigencia = 'vigente')
    or exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));
create policy fragmentos_admin_insertar on public.documentos_fragmentos for insert to authenticated
  with check (exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));
create policy fragmentos_admin_actualizar on public.documentos_fragmentos for update to authenticated
  using (exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));
create policy fragmentos_admin_eliminar on public.documentos_fragmentos for delete to authenticated
  using (exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));

create policy fuentes_propias_leer on public.fuentes_analisis for select to authenticated using (
  exists (select 1 from public.analisis a where a.id = analisis_id and a.usuario_id = auth.uid()));
create policy fuentes_propias_insertar on public.fuentes_analisis for insert to authenticated with check (
  exists (select 1 from public.analisis a where a.id = analisis_id and a.usuario_id = auth.uid()));
create policy fuentes_propias_borrar on public.fuentes_analisis for delete to authenticated using (
  exists (select 1 from public.analisis a where a.id = analisis_id and a.usuario_id = auth.uid()));

create policy enlaces_propios on public.enlaces_compartidos for select to authenticated using (usuario_id = auth.uid());
create policy enlaces_crear_propios on public.enlaces_compartidos for insert to authenticated with check (
  usuario_id = auth.uid() and exists (select 1 from public.analisis a where a.id = analisis_id and a.usuario_id = auth.uid()));
create policy enlaces_revocar_propios on public.enlaces_compartidos for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

create policy validaciones_propietario_leer on public.validaciones_agronomicas for select to authenticated using (
  experto_id = auth.uid() or exists (select 1 from public.analisis a where a.id = analisis_id and a.usuario_id = auth.uid()));
create policy validaciones_experto_insertar on public.validaciones_agronomicas for insert to authenticated with check (
  experto_id = auth.uid() and exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol in ('agronomo', 'admin')));
create policy validaciones_experto_editar on public.validaciones_agronomicas for update to authenticated using (
  experto_id = auth.uid() and exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol in ('agronomo', 'admin')))
  with check (experto_id = auth.uid());

create policy auditoria_admin_leer on public.auditoria for select to authenticated using (
  exists (select 1 from public.usuarios u where u.id = auth.uid() and u.rol = 'admin'));
create policy auditoria_insertar_propia on public.auditoria for insert to authenticated with check (actor_id = auth.uid());

create or replace function public.buscar_fragmentos_oficiales(consulta text, limite_resultados integer default 5)
returns table (
  fragmento_id uuid, documento_id uuid, titulo text, entidad text, url_oficial text,
  pagina_inicio integer, pagina_fin integer, texto text, relevancia real
)
language sql stable security invoker set search_path = public as $$
  select f.id, d.id, d.titulo, d.entidad, d.url_oficial, f.pagina_inicio, f.pagina_fin, f.texto,
    ts_rank_cd(f.search_vector, websearch_to_tsquery('spanish', consulta)) as relevancia
  from public.documentos_fragmentos f
  join public.documentos_oficiales d on d.id = f.documento_id
  where d.estado = 'activo' and d.vigencia = 'vigente'
    and f.search_vector @@ websearch_to_tsquery('spanish', consulta)
  order by relevancia desc
  limit least(greatest(limite_resultados, 1), 10);
$$;
grant execute on function public.buscar_fragmentos_oficiales(text, integer) to authenticated;

commit;

