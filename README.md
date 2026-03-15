# Didattica

AI-powered learning platform: flashcards and multiple-choice questions.

## Structure (monorepo)

- **`apps/ui`** – Next.js frontend (React, MUI, Firebase)
- **`apps/api`** – Python API (FastAPI, Poetry)

## Setup

### API

```bash
cd apps/api
poetry install
cp .env.example .env   # edit with your keys
poetry run uvicorn didattica_api.main_api:app --reload
```

### UI

```bash
cd apps/ui
npm install
npm run dev
```

## Deploy

- API: see `apps/api/Dockerfile` and `render.yaml`
- UI: e.g. Vercel pointing at `apps/ui`
