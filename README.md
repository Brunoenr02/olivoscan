# OlivoScan — versión de tesis

OlivoScan es una aplicación Next.js para el análisis **orientativo** de fotografías individuales de olivos. Integra Gemini como modelo multimodal preentrenado y una recuperación documental trazable sobre fuentes oficiales previamente revisadas.

El sistema no entrena un modelo propio, no sustituye a un ingeniero agrónomo y no presenta una hipótesis visual como diagnóstico confirmado.

## Flujo implementado

1. Autentica al usuario y aplica cuotas temporales.
2. Valida tamaño, firma binaria, MIME y dimensiones de la imagen en servidor.
3. Solicita a Gemini una salida JSON estructurada: `sano`, `sospecha`, `no_concluyente` o `no_olivo`.
4. Si existe una sospecha, busca fragmentos de documentos `activos` y `vigentes` mediante PostgreSQL full-text search.
5. Contrasta la hipótesis con pocos fragmentos y valida que las citas pertenezcan al conjunto entregado por el backend.
6. Sube la imagen solo después de validar la respuesta. Si falla la persistencia, elimina el archivo.
7. Guarda resultado, versiones de modelo/prompt, limitaciones y fuentes.

No se generan productos, dosis ni autorizaciones químicas. La aplicación bloquea esas recomendaciones hasta que exista un registro estructurado y verificado.

## Requisitos

- Node.js compatible con Next.js 16
- Proyecto Supabase de pruebas
- Entorno Cloudinary de pruebas
- Proyecto y clave Gemini de pruebas

No use credenciales ni bases de datos de producción durante el desarrollo de tesis.

## Instalación aislada

```bash
git switch codex/tesis-rag
npm ci
copy .env.example .env.local
```

Configure `.env.local` con recursos de prueba. Las variables con secretos no llevan el prefijo `NEXT_PUBLIC_`.

## Base de datos

Revise y aplique [la migración de tesis](./supabase/migrations/202611260001_tesis_rag.sql) exclusivamente en Supabase de pruebas. La migración:

- amplía estados y severidades del análisis;
- crea documentos, fragmentos, citas, validaciones, enlaces revocables y auditoría;
- habilita RLS y privilegios mínimos;
- añade la función de recuperación full-text.

Antes de usar el panel documental, cree un bucket privado con el nombre configurado en `SUPABASE_DOCUMENTS_BUCKET`.

## Gestión documental

La ruta `/admin/documentos` permite a un administrador registrar un PDF privado con metadatos y hash SHA-256. El documento inicia en `borrador`. El endpoint de fragmentos es:

```text
POST /api/admin/documentos/{id}/fragmentos
```

La activación exige fragmentos y vigencia `vigente`. La extracción/OCR debe ser revisada antes de enviar fragmentos; no se activa contenido automáticamente.

## Comandos

```bash
npm run dev
npm run lint
npm test
npm run build
npm run verify
```

## Seguridad y privacidad

- Sin `GEMINI_API_KEY`, el análisis devuelve error; no existe fallback aleatorio.
- Las imágenes Cloudinary se cargan como recursos autenticados.
- El almacenamiento local requiere `ALLOW_LOCAL_UPLOADS=true` y está prohibido en producción.
- Los enlaces compartidos usan tokens aleatorios, hash en base de datos, caducidad y revocación.
- El historial usa el JWT del usuario y RLS; no se consulta por service role.
- Los PDFs se guardan en un bucket privado y solo un administrador puede gestionarlos.
- El rate limit en memoria sirve como protección local; en despliegues con varias instancias debe reemplazarse por un contador distribuido.

## Verificación actual

- Pruebas unitarias: validación binaria y reglas del resultado estructurado.
- ESLint: sin errores; permanecen advertencias de optimización de imágenes heredadas.
- Next.js: la compilación termina correctamente. En el entorno restringido de Codex, la fase de generación no pudo crear workers (`spawn EPERM`).

## Limitaciones pendientes

- Aplicar y probar la migración en un Supabase aislado con dos usuarios.
- Crear el bucket privado y verificar Cloudinary/Gemini con credenciales de prueba.
- Incorporar y revisar documentos oficiales reales; el repositorio no incluye fuentes ficticias.
- Implementar extracción PDF/OCR por lotes y revisión editorial de fragmentos.
- Incorporar un registro químico estructurado solo después de validación normativa y agronómica.
- Ejecutar pruebas de integración y E2E contra servicios de prueba.
- Diseñar y ejecutar la validación científica con fotografías y referencia agronómica independientes.
