# nous-notifications

Servicio de **Nous** para subida de imágenes (logos de universidades) y correos transaccionales.

| | |
|---|---|
| **Stack** | Node.js 24 · Express · TypeScript · Zod · Vitest · Azure Blob Storage · Resend · arquitectura hexagonal |
| **Despliegue** | Azure App Service (`.github/workflows/deploy.yml`) |
| **Equipo** | `node` — @leonardo-200224 (LP) |
| **Puerto local** | 3001 |
| **Contrato** | [02-arquitectura.md](https://github.com/nous-edu/nous-docs/blob/develop/02-arquitectura.md#nous-notifications) |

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
Guía completa: [03-arquitectura-hexagonal.md](https://github.com/nous-edu/nous-docs/blob/develop/03-arquitectura-hexagonal.md)

## Correr en local
```bash
# Azurite (emulador de Blob) desde nous-infra: docker compose up -d azurite
cp .env.example .env
npm install
npm run dev            # http://localhost:3001/health
```

## Comandos
| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Arranca en modo desarrollo (recarga al guardar) leyendo `.env` |
| `npm run lint` | ESLint + dependency-cruiser (regla de dependencias de la arquitectura hexagonal) |
| `npm test` | Pruebas con Vitest (unitarias e integración con supertest) |
| `npm run typecheck` | Revisa los tipos de TypeScript |
| `npm run build` | Compila a `dist/` (lo que se despliega en Azure) |
| `npm start` | Corre lo compilado (`node dist/index.js`) |

Si falta `JWT_SECRET` (mínimo 32 caracteres) o `INTERNAL_API_KEY` (mínimo 16), el servicio no arranca y dice qué falta.

Antes de contribuir lee [CONTRIBUTING.md](CONTRIBUTING.md).
