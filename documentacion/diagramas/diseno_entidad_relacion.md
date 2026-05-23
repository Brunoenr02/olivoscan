# Diseño de Base de Datos — Diagrama de Entidad - Relación (DER)

Este documento presenta en **lenguaje técnico** el Diagrama de Entidad-Relación (ERD) físico de la base de datos PostgreSQL de **Supabase**, detallando las tablas, llaves primarias, foráneas, tipos de datos y cardinalidades implementadas.

---

## 1. Descripción de las Entidades y Relaciones (Lenguaje Técnico)

El modelo de datos de **OlivoScan** está estructurado sobre la base de datos relacional de Supabase (PostgreSQL) y consta de cuatro tablas principales y una tabla del esquema nativo de autenticación de Supabase:

1. **`auth.users` (Esquema Interno de Supabase Auth)**:
   - Administra el registro de usuarios, correos, hash de contraseñas y metadatos JWT.
2. **`public.usuarios` (Perfil Público)**:
   - Almacena información complementaria del usuario (nombre, foto de perfil en Cloudinary y su zona geográfica para alertas de plagas). Tiene una relación **1 a 1** con `auth.users` mediante un trigger PostgreSQL (`on_auth_user_created`).
3. **`public.analisis` (Registro de Inferencia)**:
   - Almacena el histórico de los diagnósticos de hojas de olivo. Tiene una relación **1 a N** con `public.usuarios` (un usuario realiza muchos análisis, un análisis pertenece a un único usuario).
4. **`public.notificaciones` (Avisos de Sistema)**:
   - Almacena alertas preventivas y confirmaciones de análisis para cada agricultor. Posee una relación **1 a N** con `public.usuarios` (un usuario recibe muchas notificaciones, una notificación es individual para un usuario).
5. **`public.plagas_catalogo` (Biblioteca de Plagas)**:
   - Tabla maestra de consulta para el catálogo educativo de plagas y prevención fitosanitaria. Es independiente de los registros de usuario, aunque se relaciona semánticamente con `analisis.plaga_detectada`.

---

## 2. Diagrama de Entidad - Relación (PlantUML)

A continuación, se define el diagrama ERD en sintaxis PlantUML utilizando la notación *Crow's Foot* para representar las cardinalidades exactas.

```plantuml
@startuml "Diagrama Entidad Relación OlivoScan"

' Estilos generales del diagrama ERD
!theme plain
skinparam roundcorner 5
skinparam linetype ortho
skinparam class {
    BackgroundColor #FFFFFF
    BorderColor #37474F
    ArrowColor #546E7A
}

' Definición de Entidades
entity "auth.users (Supabase Auth)" as UsersAuth {
    * id : uuid <<PK>>
    --
    email : text
    raw_user_meta_data : jsonb
    created_at : timestamp
}

entity "public.usuarios" as Usuarios {
    * id : uuid <<PK>> <<FK>>
    --
    nombre : text
    email : text
    foto_url : text
    zona_geografica : text
    * creado_en : timestamp_tz
}

entity "public.analisis" as Analisis {
    * id : uuid <<PK>>
    --
    * usuario_id : uuid <<FK>>
    * imagen_url : text
    * plaga_detectada : text
    * confianza : numeric
    * severidad : text <<check ('leve', 'moderado', 'grave')>>
    descripcion : text
    recomendacion : text
    plaga_corregida : text
    notas : text
    * modelo_version : text
    * creado_en : timestamp_tz
}

entity "public.notificaciones" as Notificaciones {
    * id : uuid <<PK>>
    --
    * usuario_id : uuid <<FK>>
    * mensaje : text
    * tipo : text <<check ('alerta', 'analisis_completo')>>
    * leida : boolean <<default: false>>
    * creado_en : timestamp_tz
}

entity "public.plagas_catalogo" as PlagasCatalogo {
    * id : uuid <<PK>>
    --
    * nombre : text <<unique>>
    * descripcion : text
    * sintomas : text
    * condiciones : text
    * tratamiento_quimico : text
    * tratamiento_organico : text
    imagen_referencia_url : text
    * meses_riesgo : text[]
    * creado_en : timestamp_tz
}

' Relaciones y Cardinalidades

' Un usuario de autenticación tiene exactamente un perfil público (1 a 1)
UsersAuth ||--|| Usuarios : "extiende perfil vía Trigger"

' Un usuario puede realizar 0 o muchos análisis
Usuarios ||--o{ Analisis : "realiza"

' Un usuario puede recibir 0 o muchas notificaciones
Usuarios ||--o{ Notificaciones : "recibe"

' Relación conceptual implícita (no restrictiva físicamente en DB para permitir IA de texto libre)
Analisis }o..o| PlagasCatalogo : "corresponde a"

@enduml
```

---

## 3. Integridad Referencial y Reglas de Negocio en la Base de Datos

* **Trigger de Creación de Perfil (`handle_new_user`)**: Cuando un usuario se registra mediante Supabase Auth, se dispara una función plpgsql que inserta automáticamente una fila en `public.usuarios` mapeando los campos `id`, `nombre`, `email`, `foto_url` y `zona_geografica` desde los metadatos de autenticación.
* **Eliminación en Cascada (`ON DELETE CASCADE`)**: Las llaves foráneas `usuario_id` en las tablas `analisis` y `notificaciones` tienen la regla de integridad `on delete cascade`. Si se elimina un registro de la tabla `usuarios` (o la cuenta de auth), la base de datos purga de manera automática todos sus análisis y alertas asociadas para proteger la privacidad de los datos y evitar registros huérfanos.
* **Restricción Check en Severidad (`check (severidad in (...))`)**: Garantiza a nivel de base de datos que el campo `severidad` solo tome los valores `'leve'`, `'moderado'` o `'grave'`.
* **Restricción Check en Tipo de Notificación (`check (tipo in (...))`)**: Asegura que el tipo de notificación sea `'alerta'` o `'analisis_completo'`.
