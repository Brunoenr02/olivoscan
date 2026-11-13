// ============================================================
// NOMBRE OBJETO: lib/supabase.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-09, RF-10
// CASO DE USO: UC-01 (Registrar Cuenta), UC-02 (Iniciar Sesión), UC-03 (Actualizar Perfil), UC-04 (Restablecer Contraseña), UC-07 (Analizar imagen de hoja), UC-09 (Confirmar Diagnóstico / feedback), UC-20 (Gestionar notificaciones)
// DESCRIPCION: Inicialización del cliente de Supabase para la comunicación
//              con la base de datos y autenticación.
// ============================================================

import { createClient } from '@supabase/supabase-js'

const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-project.supabase.co'
const claveAnonimaSupabase = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

/**
 * Cliente de conexión principal de Supabase para la aplicación OlivoScan.
 * Expone métodos de autenticación, almacenamiento y consultas a base de datos pública.
 */
export const supabase = createClient(urlSupabase, claveAnonimaSupabase)
