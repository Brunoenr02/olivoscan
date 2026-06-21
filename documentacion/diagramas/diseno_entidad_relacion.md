# Diseño de Base de Datos — Diagrama de Entidad - Relación (DER)

Este documento presenta en **lenguaje técnico** el Diagrama de Entidad-Relación (ERD) físico de la base de datos PostgreSQL de **Supabase** para **OlivoScan**. Detalla las tablas, llaves primarias y foráneas, tipos de datos, restricciones físicas (constraints), triggers y políticas de **RLS (Row Level Security)** que garantizan la integridad y la seguridad del sistema.

---

## 1. Definición del Esquema y Políticas RLS (Lenguaje Técnico)

El modelo de persistencia de **OlivoScan** está compuesto por cinco tablas principales distribuidas en dos esquemas de PostgreSQL (`auth` y `public`):

1. **`auth.users` (Esquema Interno de Supabase Auth)**:
   * **Propósito**: Gestionar credenciales, cifrado de contraseñas y tokens JWT.
   * **Campos clave**: `id (uuid, PK)`, `email (text)`, `created_at (timestamp)`.
2. **`public.usuarios` (Perfil Público)**:
   * **Propósito**: Almacena el perfil visible del agricultor y su ubicación para las alertas estacionales.
   * **Seguridad (RLS)**:
     * *Select*: `auth.uid() = id` (solo lectura propia).
     * *Update*: `auth.uid() = id` (solo modificación propia).
   * **Relación**: 1-a-1 con `auth.users` mediante trigger reactivo.
3. **`public.analisis` (Histórico de Inferencia e IA)**:
   * **Propósito**: Almacena la telemetría de imágenes subidas a Cloudinary, resultados del modelo YOLOv8, sugerencias fitosanitarias de la IA generativa y feedback del usuario.
   * **Seguridad (RLS)**:
     * *Select / Insert / Update*: `auth.uid() = usuario_id` (aislamiento completo por agricultor).
4. **`public.notificaciones` (Mensajería y Alertas)**:
   * **Propósito**: Canal de notificaciones push/in-app para avisar sobre análisis finalizados o alertas biológicas.
   * **Seguridad (RLS)**:
     * *Select / Insert / Update*: `auth.uid() = usuario_id`.
5. **`public.plagas_catalogo` (Biblioteca Fitosanitaria)**:
   * **Propósito**: Tabla maestra de fichas técnicas para consulta y educación agrónoma.
   * **Seguridad (RLS)**:
     * *Select / Insert*: `auth.role() = 'authenticated'` (lectura/escritura abierta a todo usuario registrado).

---

## 2. Diagrama de Entidad - Relación Técnico (PlantUML)

A continuación, se define el diagrama ERD físico en sintaxis PlantUML, coloreado de manera consistente con el diseño de módulos y componentes del sistema:

```plantuml
@startuml "Diagrama Entidad Relación Completo - OlivoScan"

' Estilos generales del diagrama ERD
!theme plain
skinparam roundcorner 10
skinparam linetype ortho
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 12

' Colores de bordes y fondos por tabla
skinparam class {
    BackgroundColor<<auth>> #FFF8E1
    BorderColor<<auth>> #F9A825
    
    BackgroundColor<<usuarios>> #E3F2FD
    BorderColor<<usuarios>> #1565C0
    
    BackgroundColor<<analisis>> #E8F5E9
    BorderColor<<analisis>> #388E3C
    
    BackgroundColor<<notificaciones>> #FCE4EC
    BorderColor<<notificaciones>> #C62828
    
    BackgroundColor<<catalogo>> #F3E5F5
    BorderColor<<catalogo>> #7B1FA2
}

' Definición de Tablas (Entidades Físicas)

entity "auth.users\n(Supabase Auth)" as UsersAuth <<auth>> {
    * id : uuid [PK]
    --
    email : text
    encrypted_password : text
    raw_user_meta_data : jsonb
    created_at : timestamp
}

entity "public.usuarios\n(Perfiles de Usuario)" as Usuarios <<usuarios>> {
    * id : uuid [PK] [FK -> auth.users.id]
    --
    nombre : text
    email : text
    foto_url : text
    zona_geografica : text
    * creado_en : timestamptz [default: now()]
}

entity "public.analisis\n(Diagnósticos de Inferencia)" as Analisis <<analisis>> {
    * id : uuid [PK] [default: gen_random_uuid()]
    --
    * usuario_id : uuid [FK -> public.usuarios.id]
    * imagen_url : text
    * plaga_detectada : text
    * confianza : numeric
    * severidad : text [CHECK (leve, moderado, grave)]
    descripcion : text
    recomendacion : text
    plaga_corregida : text
    notas : text
    * modelo_version : text
    * creado_en : timestamptz [default: now()]
}

entity "public.notificaciones\n(Alertas del Sistema)" as Notificaciones <<notificaciones>> {
    * id : uuid [PK] [default: gen_random_uuid()]
    --
    * usuario_id : uuid [FK -> public.usuarios.id]
    * mensaje : text
    * tipo : text [CHECK (alerta, analisis_completo)]
    * leida : boolean [default: false]
    * creado_en : timestamptz [default: now()]
}

entity "public.plagas_catalogo\n(Fichas Fitosanitarias)" as PlagasCatalogo <<catalogo>> {
    * id : uuid [PK] [default: gen_random_uuid()]
    --
    * nombre : text [UNIQUE]
    * descripcion : text
    * sintomas : text
    * condiciones : text
    * tratamiento_quimico : text
    * tratamiento_organico : text
    imagen_referencia_url : text
    * meses_riesgo : text[]
    * creado_en : timestamptz [default: now()]
}

' Relaciones y Cardinalidades (Crow's Foot notation)

' Un usuario de autenticación tiene un único perfil público
UsersAuth ||--|| Usuarios : "1:1 - Creado vía trigger handle_new_user()"

' Un usuario tiene de 0 a N análisis en su historial (ON DELETE CASCADE)
Usuarios ||--o{ Analisis : "1:N - Realiza"

' Un usuario recibe de 0 a N notificaciones (ON DELETE CASCADE)
Usuarios ||--o{ Notificaciones : "1:N - Recibe"

' Relación semántica e implícita de catálogos con detecciones de plagas
Analisis }o..o| PlagasCatalogo : "N:1 (Semántica) - Mapea a"

@enduml
```

---

## 3. Restricciones e Integridad del Modelo Físico

El motor de base de datos de PostgreSQL (Supabase) valida y ejecuta de manera automatizada las siguientes reglas de integridad:

### A. Triggers e Inserción Automatizada
* **Trigger `on_auth_user_created`**: Escucha inserciones exitosas en la tabla `auth.users`. Tras registrar un usuario, invoca la función de base de datos `public.handle_new_user()`, la cual extrae el nombre, correo, foto de perfil y zona geográfica desde el JSON `raw_user_meta_data` e inicializa de manera segura el perfil en `public.usuarios`.

### B. Integridad Referencial y Eliminación en Cascada
* **`ON DELETE CASCADE`**: Las llaves foráneas `usuario_id` en las tablas `public.analisis` y `public.notificaciones` apuntan a `public.usuarios(id)` con la restricción `on delete cascade`. Si se elimina la cuenta de un agricultor en Supabase, el motor de la base de datos purga de forma inmediata y automática todos los análisis, imágenes y notificaciones del usuario de forma atómica.

### C. Restricciones Check y Dominios de Datos
* **Severidad en Análisis**: `CHECK (severidad in ('leve', 'moderado', 'grave'))` impide la inserción de niveles de daño inválidos generados por fallas del backend o mocks.
* **Tipo en Notificaciones**: `CHECK (tipo in ('alerta', 'analisis_completo'))` asegura que la mensajería interna corresponda a los canales programados.
* **Catálogo Único**: `nombre UNIQUE` en la tabla `public.plagas_catalogo` evita fichas de plagas duplicadas en el sistema educativo.
