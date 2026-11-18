import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Variables de entorno de prueba para entorno aislado
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test-isolated.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'mock-anon-test-key'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-test-key'
process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = 'mock-cloudinary-cloud'
process.env.CLOUDINARY_CLOUD_NAME = 'mock-cloudinary-cloud'
process.env.CLOUDINARY_API_KEY = 'mock-api-key'
process.env.CLOUDINARY_API_SECRET = 'mock-api-secret'

if (typeof window !== 'undefined') {
  // Mock de window.matchMedia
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

  // Mock de Image para entornos jsdom
  window.Image = class MockImage {
    constructor() {
      this.width = 100
      this.height = 100
    }
    set src(url) {
      setTimeout(() => {
        if (url && (url.includes('error') || url.includes('invalida') || url.includes('inexistente'))) {
          if (this.onerror) this.onerror(new Error('Image load failed'))
        } else {
          if (this.onload) this.onload()
        }
      }, 5)
    }
  }

  // Mock de Canvas para renderizado de imágenes a base64
  HTMLCanvasElement.prototype.getContext = function () {
    return {
      drawImage: vi.fn(),
      getImageData: vi.fn(),
      putImageData: vi.fn(),
    }
  }
  HTMLCanvasElement.prototype.toDataURL = function () {
    return 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='
  }

  if (typeof FileReader !== 'undefined') {
    FileReader.prototype.readAsDataURL = function (blob) {
      setTimeout(() => {
        Object.defineProperty(this, 'result', {
          value: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/',
          configurable: true,
          writable: true,
        })
        if (this.onload) {
          this.onload({ target: { result: this.result } })
        }
      }, 5)
    }
  }
  HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
    const blob = new Blob(['mock-image-blob'], { type: type || 'image/jpeg' })
    if (callback) callback(blob)
  }

  if (!URL.createObjectURL) {
    URL.createObjectURL = vi.fn((blob) => `blob:http://localhost:3000/mock-preview-${Math.random().toString(36).substring(7)}`)
  }
  if (!URL.revokeObjectURL) {
    URL.revokeObjectURL = vi.fn()
  }
}
