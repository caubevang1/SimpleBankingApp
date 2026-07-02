# Simple Banking App
RM

## Cấu trúc

```
├── Backend/    # NestJS API (TypeORM, Swagger)
├── Frontend/   # React + Vite + TS (AntD, React Query, Zustand)
├── Database/   # docker-compose PostgreSQL + schema tham khảo
```

## Chạy dự án (dev)

### 1. Database

```bash
cd Database
copy .env.example .env
docker compose up -d
```

### 2. Backend

```bash
cd Backend
copy .env.example .env
npm install
npm run migration:run   # tạo schema
npm run start:dev       # http://localhost:3000 — Swagger: /api/docs
```

### 3. Frontend

```bash
cd Frontend
copy .env.example .env
npm install
npm run dev             # http://localhost:5173
```

