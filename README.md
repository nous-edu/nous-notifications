# nous-notifications

Servicio de **Nous** para subida de imágenes (logos de universidades) y correos transaccionales.

| | |
|---|---|
| **Stack** | Node.js 24 · Express · TypeScript · Zod · Vitest · Azure Blob Storage · Resend · arquitectura hexagonal |
| **Despliegue** | Azure App Service (`.github/workflows/deploy.yml`) |
| **Equipo** | `node` — @leonardo-200224 (LP) |
| **Puerto local** | 3001 |
| **Contrato** | [02-arquitectura.md](https://github.com/rumbo-edu/nous-docs/blob/develop/02-arquitectura.md#nous-notifications) |

## Endpoints
| Método | Ruta | Acceso |
|--------|------|--------|
| GET | `/health` | público |
| POST | `/api/uploads/image` | JWT (University/Admin) |
| POST | `/internal/emails` | header `x-api-key` |

## Arquitectura hexagonal
```
src/domain/                 reglas: tipos de imagen permitidos, tamaño máximo, mensaje de correo
src/application/ports/in    SendEmail, UploadImage
src/application/ports/out   EmailSender, ImageStorage, TemplateRenderer
src/application/use-cases   implementación de los casos de uso
src/adapters/in/http        rutas Express, middlewares (JWT, x-api-key), esquemas Zod
src/adapters/out/storage    AzureBlobImageStorage   (local: Azurite)
src/adapters/out/email      ResendEmailSender
src/container.ts            une puertos con adaptadores
```
Guía completa: [03-arquitectura-hexagonal.md](https://github.com/rumbo-edu/nous-docs/blob/develop/03-arquitectura-hexagonal.md)

## Correr en local
```bash
# Azurite (emulador de Blob) desde nous-infra: docker compose up -d azurite
cp .env.example .env
npm install
npm run dev
```

Antes de contribuir lee [CONTRIBUTING.md](CONTRIBUTING.md).
