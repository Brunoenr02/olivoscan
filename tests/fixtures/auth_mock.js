// ============================================================
// ARCHIVO: tests/fixtures/auth_mock.js
// DESCRIPCION: Fixtures y generadores de datos controlados para
//              pruebas de UC-01 a UC-04 (Autenticación y Perfil).
// ============================================================

export const MOCK_USUARIO_AGRICULTOR = {
  id: 'usr-agric-1001',
  email: 'carlos.mamani@olivoscan.com',
  user_metadata: {
    nombre: 'Carlos Mamani Vilca',
    zona_geografica: 'La Yarada - Los Palos, Tacna',
  },
  app_metadata: {
    provider: 'email',
  },
}

export const MOCK_PERFIL_AGRICULTOR = {
  id: 'usr-agric-1001',
  nombre: 'Carlos Mamani Vilca',
  zona_geografica: 'La Yarada - Los Palos, Tacna',
  rol: 'agricultor',
  creado_en: '2026-08-15T10:00:00Z',
}

export const MOCK_USUARIO_ADMIN = {
  id: 'usr-admin-2002',
  email: 'admin.agronomo@olivoscan.com',
  user_metadata: {
    nombre: 'Ing. Rodrigo Albarracín',
    zona_geografica: 'Tacna Cercado',
  },
}

export const MOCK_PERFIL_ADMIN = {
  id: 'usr-admin-2002',
  nombre: 'Ing. Rodrigo Albarracín',
  zona_geografica: 'Tacna Cercado',
  rol: 'admin',
  creado_en: '2026-08-01T08:00:00Z',
}

export const MOCK_SESSION_TOKEN = 'mock-jwt-bearer-token-abc-123'

