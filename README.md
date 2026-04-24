# 🍅 Inpodoro

Aplicación de productividad centrada en el método Pomodoro, combinada con gestión de tareas y tablero Kanban.

## Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui**
- **Prisma** + **PostgreSQL**
- **NextAuth v5** (Auth.js)
- **Zod** + **React Hook Form**
- **Recharts** para gráficos
- **@dnd-kit** para drag & drop
- **Lucide Icons**

## Requisitos

- Node.js ≥ 22.6.0 (usá `nvm use` si tenés NVM)
- Docker (para PostgreSQL) o PostgreSQL local
- npm

## Setup

```bash
# 1. Instalá dependencias
npm install

# 2. Levantá PostgreSQL con Docker
docker compose up -d

#3. Copiá y configurá variables de entorno
cp .env.example .env
# Editá .env si es necesario

# 4. Generá el Prisma client + migraciones
npx prisma generate
npx prisma migrate dev --name init

# 5. Cargá datos de ejemplo
npx prisma db seed

# 6. Levantá el servidor de desarrollo
npm run dev
```

Abrí http://localhost:3000

## Demo user

- **Email:** demo@inpodoro.app
- **Password:** demo1234

## Estructura

```
src/
├── app/           # Páginas y layouts (App Router)
├── components/    # Componentes React
├── actions/       # Server Actions
├── hooks/         # Custom hooks
├── lib/           # Utilidades, auth, prisma, validaciones
├── types/         # TypeScript types
└── middleware.ts   # Auth middleware
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run db:migrate` | Ejecutar migraciones |
| `npm run db:seed` | Cargar seed data |
| `npm run db:studio` | Abrir Prisma Studio |
| `npm run db:reset` | Reset completo de BD |

## Funcionalidades

- ✅ Autenticación (login/registro)
- ✅ Dashboard con métricas
- ✅ Gestión de tareas (CRUD completo)
- ✅ Tablero Kanban (drag & drop)
- ✅ Temporizador Pomodoro
- ✅ Analíticas y gráficos
- ✅ Configuración de usuario
- ✅ Modo claro/oscuro
- ✅ Responsive design
- ✅ Landing page
