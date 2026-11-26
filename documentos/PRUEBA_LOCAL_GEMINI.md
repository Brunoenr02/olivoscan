# Prueba local usando solo Gemini

Este modo permite probar el analisis visual sin configurar Supabase ni Cloudinary. La imagen se envia a Gemini, pero OlivoScan no la guarda en disco, en una base de datos ni en el historial.

## 1. Configurar variables locales

Cree un archivo `.env.local` en la raiz del proyecto con:

```env
GEMINI_API_KEY=reemplace_con_su_clave
GEMINI_MODEL=gemini-2.5-flash
GEMINI_TIMEOUT_MS=30000
ENABLE_LOCAL_GEMINI_TEST=true
```

No use el prefijo `NEXT_PUBLIC_` para `GEMINI_API_KEY`: la clave debe permanecer en el servidor.

## 2. Iniciar la aplicacion

```powershell
npm run dev
```

Abra `http://localhost:3000/prueba-local`, seleccione una imagen JPEG, PNG o WebP y pulse **Analizar imagen**.

## Alcance y seguridad

- La pagina y su API solo funcionan con `next dev` y `ENABLE_LOCAL_GEMINI_TEST=true`.
- En una compilacion de produccion devuelven 404.
- No se requiere iniciar sesion.
- No se ejecuta RAG porque no existe un corpus oficial local conectado.
- El resultado es una observacion orientativa y no confirma un diagnostico fitosanitario.
- Gemini puede conservar o procesar los datos segun las condiciones de la cuenta y modalidad de API utilizada; use fotografias de prueba sin datos personales.
