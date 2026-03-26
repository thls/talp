# TalP (Next.js 16 + Docker)

Este repositório contém um esqueleto do sistema TalP com:
- Next.js 16 (App Router) + TypeScript
- `Dockerfile` e `docker-compose.yml` para desenvolvimento e build

## Requisitos
- Docker Engine + Docker Compose

## Rodar
1. Subir em modo desenvolvimento:
   - `docker compose up --build`
2. Acessar:
   - `http://localhost:3000`

## Healthcheck (sanidade)
- `GET http://localhost:3000/api/health`

## Próximos passos
Implementar os fluxos descritos em `system_requirements.txt`:
- CRUD de questões
- CRUD de exames
- geração de provas individualizadas (PDF/CSV)
- importação e correção (strict/partial)
- geração de relatório

