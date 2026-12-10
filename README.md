# rumbo-notifications

Servicio de **Rumbo** para subida de imágenes (logos de universidades) y correos transaccionales.

| | |
|---|---|
| **Stack** | Node.js 24 · Express · TypeScript · Zod · Vitest · Cloudinary · Resend |
| **Equipo** | `node` — ND-2 |
| **Puerto local** | 3001 |
| **Contrato** | [02-arquitectura.md](https://github.com/rumbo-edu/rumbo-docs/blob/develop/02-arquitectura.md#rumbo-notifications) |

## Endpoints
| Método | Ruta | Acceso |
|--------|------|--------|
| GET | `/health` | público |
| POST | `/api/uploads/image` | JWT (University/Admin) |
| POST | `/internal/emails` | header `x-api-key` |

## Estructura esperada
```
src/routes  src/services  src/middlewares  src/templates  src/index.ts
tests/
```

## Correr en local
```bash
cp .env.example .env
npm install
npm run dev
```

Antes de contribuir lee [CONTRIBUTING.md](CONTRIBUTING.md).
