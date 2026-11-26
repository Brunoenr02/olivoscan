# Estado de implementación del plan de tesis

Fecha de corte: 26 de noviembre de 2026. Rama aislada: `codex/tesis-rag`, creada desde `master`. No se incorporó `origin/desarrollo` y no se realizó push, merge ni despliegue.

## Implementado en código

- Eliminación de respuestas simuladas cuando falta Gemini.
- Esquema JSON y validación local con estados explícitos de incertidumbre.
- Validación backend de tamaño, firma, MIME y dimensiones JPEG/PNG/WebP.
- Timeout, reintentos acotados y cuotas locales por usuario/proyecto.
- Almacenamiento posterior al análisis y compensación ante fallos.
- Severidades `no_aplica` y `no_evaluable`.
- Presentación cualitativa sin porcentajes de precisión.
- Comparación sin afirmar evolución cuando no existe una unidad agrícola común.
- Dashboard separado entre análisis y muestras con sospecha.
- RAG full-text con filtro por fuente activa/vigente y control de IDs citables.
- Bloqueo de productos, ingredientes, dosis y autorizaciones generadas libremente.
- Inventario de PDFs privado, hash, estados editoriales, fragmentos y auditoría.
- Migración versionada con RLS para conocimiento, citas, validaciones y enlaces compartidos.
- Enlaces compartidos aleatorios, caducables y revocables.
- Pruebas unitarias del esquema y validación de imágenes.

## Requiere infraestructura o revisión humana

- Ejecutar la migración en Supabase de pruebas y crear el bucket privado.
- Configurar Cloudinary y Gemini de pruebas.
- Recopilar PDF oficiales, verificar su vigencia y documentar permisos de uso.
- Extraer/OCR, fragmentar y revisar manualmente contenido antes de activarlo.
- Validación agronómica de taxonomía, catálogo y contenido técnico.
- Tabla verificada de productos autorizados/restringidos; hasta entonces no se muestran químicos.
- Pruebas de RLS con usuario A, usuario B y administrador.
- Pruebas de integración/E2E y medición de latencia/tokens con servicios reales de prueba.
- Diseño, piloto y evaluación científica de la tesis.

## Resultado de verificaciones locales

- `node --test tests/*.test.mjs`: 8/8 pruebas aprobadas.
- `npm run lint`: aprobado, con advertencias heredadas de uso de `<img>` y una dependencia de hook.
- `next build`: compilación de código aprobada; la colección de páginas fue bloqueada por la política local de procesos (`spawn EPERM`).

