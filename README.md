# CRM Techworld

Sistema de gestión comercial para **Technology World** (Guatemala): prospectos, clientes, oportunidades, cotizaciones, proyectos de instalación y tickets de soporte.

Proyecto de Ingeniería de Software basado en Pressman, *Ingeniería del Software: Un enfoque práctico*, 7.ª ed.

## Arquitectura

```text
web/  (React + Vite)  →  api/  (NestJS + Prisma)  →  Supabase (PostgreSQL)
      lo que ve el usuario     reglas y permisos          donde se guardan los datos
```

| Carpeta | Qué contiene |
|---|---|
| `api/` | API REST. `src/` tiene un módulo por funcionalidad (controlador → servicio → Prisma). `prisma/schema.prisma` define todas las tablas. |
| `web/` | Frontend en React. Por ahora solo trae una pantalla que prueba la conexión. |

## Requisitos

- [Node.js 20 o superior](https://nodejs.org) (versión LTS)
- [Git](https://git-scm.com) o GitHub Desktop
- Un proyecto en [Supabase](https://supabase.com)
- VS Code (recomendado)

## Primera vez: paso a paso

### 1. Descargar el proyecto

```bash
git clone https://github.com/Rapante45/CRM.git
cd CRM
```

### 2. Configurar la API y conectar Supabase

```bash
cd api
npm install
```

Copia el archivo `.env.example` y renómbralo como `.env` (dentro de `api/`). Ábrelo y pega tus datos de Supabase:

1. En Supabase, entra a tu proyecto y haz clic en **Connect** (arriba).
2. Elige la opción **ORM → Prisma**.
3. Copia `DATABASE_URL` y `DIRECT_URL` en tu `.env`.
4. Cambia `[YOUR-PASSWORD]` por la contraseña de tu base de datos.

> ⚠️ El archivo `.env` tiene tu contraseña. Ya está en `.gitignore`, así que no se sube a GitHub. No lo compartas.

### 3. Crear las tablas en Supabase

```bash
npx prisma migrate dev --name inicial
npm run db:seed
```

El primer comando crea todas las tablas y el segundo carga las etapas del pipeline y un catálogo de ejemplo. Puedes verlas en Supabase → **Table Editor**, o con `npm run prisma:studio`.

### 4. Encender la API

```bash
npm run start:dev
```

Abre http://localhost:3000/api/salud. Si ves `"baseDeDatos": "ok"`, la API ya habla con Supabase.

### 5. Encender el frontend (en otra terminal)

```bash
cd web
npm install
npm run dev
```

Abre http://localhost:5173. Deben aparecer las tres capas en **Conectado**.

## Comandos útiles

| Dónde | Comando | Para qué |
|---|---|---|
| `api/` | `npm run start:dev` | API con recarga automática |
| `api/` | `npx prisma migrate dev --name <cambio>` | Aplicar cambios del `schema.prisma` a Supabase |
| `api/` | `npm run prisma:studio` | Ver y editar los datos en el navegador |
| `web/` | `npm run dev` | Frontend en modo desarrollo |

## Endpoints disponibles

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/salud` | Estado de la API y de la base de datos |
| GET | `/api/clientes?buscar=` | Lista de clientes |
| GET | `/api/clientes/:id` | Ficha de un cliente |

## Forma de trabajo

- Ramas: `main` (estable) ← `develop` (integración) ← `feature/<modulo>-<tarea>`.
- Commits con prefijo: `feat:`, `fix:`, `docs:`.
- Sprints de 2 semanas con un tablero en GitHub Projects (sección 2.5 del documento de ingeniería).

## Próximos pasos (Sprint 1)

- [ ] Autenticación: login con JWT y roles (admin, gerente, vendedor, técnico)
- [ ] Tailwind CSS + componentes en `web/`
- [ ] Pantallas de login, inicio y clientes según el prototipo aprobado
- [ ] CRUD completo de clientes y contactos
- [ ] Prospectos y endpoint público para el formulario del sitio web
