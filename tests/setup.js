import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Variables de entorno de prueba para entorno aislado
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test-isolated.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'mock-anon-test-key'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-test-key'
process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = 'mock-cloudinary-cloud'
process.env.CLOUDINARY_API_KEY = 'mock-api-key'
process.env.CLOUDINARY_API_SECRET = 'mock-api-secret'

// Mock de window.matchMedia si se necesita
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}
