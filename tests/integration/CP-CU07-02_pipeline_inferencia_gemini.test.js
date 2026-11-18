// ============================================================
// ARCHIVO: tests/integration/CP-CU07-02_pipeline_inferencia_gemini.test.js
// CASO DE PRUEBA: CP-CU07-02 (Prueba de Integración)
// MODULO: Pipeline de Inferencia IA (UC-07 / RF-002)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/analisis/route'

vi.mock('@/lib/cloudinary', () => ({
  subirImagen: vi.fn().mockResolvedValue('https://res.cloudinary.com/olivoscan/image/upload/v1/mock-leaf.jpg'),
}))

vi.mock('@/lib/gemini', () => ({
  analizarImagenConGemini: vi.fn().mockResolvedValue({
    es_olivo: true,
    tiene_plaga: true,
    diagnostico: {
      plaga_nombre_comun: 'Repilo del olivo (Spilocaea oleagina)',
      porcentaje_certeza: 92.4,
      nivel_severidad: 'Moderado',
      sintomas_observados: 'Manchas foliares características',
    },
    recomendaciones: {
      tratamiento_quimico: 'Aplicación de Difenoconazol',
      tratamiento_organico: 'Oxicloruro de cobre preventivo',
    },
  }),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: 'usr-tacna-101', email: 'carlos@olivoscan.com' } },
        error: null,
      }),
    },
    from: vi.fn(() => ({
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn().mockResolvedValue({
            data: {
              id: 'diag-uuid-999',
              usuario_id: 'usr-tacna-101',
              plaga_detectada: 'Repilo del olivo (Spilocaea oleagina)',
              severidad: 'moderado',
              certeza: 92.4,
              imagen_url: 'https://res.cloudinary.com/olivoscan/image/upload/v1/mock-leaf.jpg',
            },
            error: null,
          }),
        })),
      })),
    })),
  })),
}))

describe('CP-CU07-02: Pipeline de inferencia con Google Gemini API y Supabase (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe rechazar con HTTP 401 si no se envía cabecera Bearer', async () => {
    const request = new Request('http://localhost:3000/api/analisis', {
      method: 'POST',
    })

    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('2. Debe procesar imagen foliar y retornar diagnóstico guardado con HTTP 200', async () => {
    const mockFile = {
      arrayBuffer: async () => Buffer.from('mock-image-bytes').buffer,
      type: 'image/jpeg',
      name: 'hoja_enferma.jpg',
    }

    const request = new Request('http://localhost:3000/api/analisis', {
      method: 'POST',
      headers: {
        authorization: 'Bearer mock-jwt-token',
      },
    })
    request.formData = async () => ({
      get: (field) => (field === 'imagen' ? mockFile : null),
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos).toBeDefined()
    expect(json.datos.plaga_detectada).toBe('Repilo del olivo (Spilocaea oleagina)')
  })
})
