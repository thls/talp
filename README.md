# TALP (Monorepo)

Monorepo com:
- Frontend: React + TypeScript (Vite)
- Backend: Node.js + TypeScript (Express)
- Integração dev via proxy do Vite (`/api/*`)

## Pré-requisitos
- Node.js instalado
- Yarn instalado

## Setup
1. Copie os exemplos de `.env`:
   - `apps/api/.env.example` -> `apps/api/.env`
   - `apps/web/.env.example` -> `apps/web/.env`
2. Instale dependências na raiz:
   - `yarn install`
3. Rode em desenvolvimento:
   - `yarn dev`

## Endpoints de verificação
- Backend: `GET /api/health`

