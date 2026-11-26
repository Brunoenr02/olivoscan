# Migraciones de la versión de tesis

Estas migraciones están diseñadas para un proyecto Supabase **de pruebas**, no para producción.

1. Cree o seleccione un proyecto aislado.
2. Revise el esquema base y haga una copia de seguridad.
3. Ejecute las migraciones en orden con Supabase CLI o el editor SQL del proyecto de pruebas.
4. Verifique las políticas RLS con dos usuarios diferentes antes de cargar datos reales.

La aplicación no recomienda productos químicos por inferencia. Solo documentos con estado `activo` y vigencia `vigente` participan en la recuperación.

