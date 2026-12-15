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

En el mismo `.env` llena también:

- `JWT_SECRET`: una clave larga y aleatoria para firmar las sesiones. Genérala con:
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `ADMIN_NOMBRE`, `ADMIN_CORREO` y `ADMIN_CONTRASENA`: tu primer usuario administrador.

### 3. Crear las tablas en Supabase

```bash
npx prisma migrate dev --name inicial
npm run db:seed
```

El primer comando crea todas las tablas. El segundo crea el **usuario administrador** y carga las etapas del pipeline y un catálogo de ejemplo; se puede correr varias veces sin duplicar nada. Puedes ver los datos en Supabase → **Table Editor**, o con `npm run prisma:studio`.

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

Abre http://localhost:5173 e inicia sesión con el correo y la contraseña de administrador del `.env`. Desde **Usuarios** puedes crear las cuentas de los demás.

## Comandos útiles

| Dónde | Comando | Para qué |
|---|---|---|
| `api/` | `npm run start:dev` | API con recarga automática |
| `api/` | `npx prisma migrate dev --name <cambio>` | Aplicar cambios del `schema.prisma` a Supabase |
| `api/` | `npm run prisma:studio` | Ver y editar los datos en el navegador |
| `web/` | `npm run dev` | Frontend en modo desarrollo |

## Endpoints disponibles

Todas las rutas exigen sesión (`Authorization: Bearer <token>`), salvo las marcadas como públicas.

| Método | Ruta | Quién puede | Descripción |
|---|---|---|---|
| GET | `/api/salud` | Pública | Estado de la API y de la base de datos |
| POST | `/api/auth/login` | Pública | Inicia sesión: `{ correo, contrasena }` → `{ token, usuario }` |
| GET | `/api/auth/yo` | Cualquier usuario | Datos de la sesión actual |
| GET | `/api/usuarios` | Admin | Lista de usuarios |
| POST | `/api/usuarios` | Admin | Crea un usuario |
| PATCH | `/api/usuarios/:id` | Admin | Cambia nombre, rol, contraseña o activo |
| GET | `/api/usuarios/vendedores` | Admin, gerente | Usuarios a los que se pueden asignar clientes |
| GET | `/api/clientes?buscar=&vendedorId=&sector=` | Admin, gerente, vendedor* | Lista de clientes |
| GET | `/api/clientes/:id` | Admin, gerente, vendedor* | Ficha 360° del cliente |
| POST | `/api/clientes` | Admin, gerente, vendedor | Crea un cliente (con contacto principal opcional) |
| PATCH | `/api/clientes/:id` | Admin, gerente, vendedor* | Edita un cliente |
| DELETE | `/api/clientes/:id` | Admin, gerente | Borrado lógico (conserva el historial) |
| POST / PATCH / DELETE | `/api/clientes/:id/contactos[/:contactoId]` | Admin, gerente, vendedor* | Contactos del cliente |
| POST | `/api/clientes/:id/actividades` | Admin, gerente, vendedor* | Registra una llamada, WhatsApp, visita o nota |

\* El vendedor solo ve y modifica **sus** clientes; gerente y administrador ven todos.

## Roles y permisos

| Rol | Ve |
|---|---|
| Administrador | Todo, incluida la gestión de usuarios |
| Gerente | Todos los módulos comerciales, operación y reportes |
| Vendedor | Prospectos, clientes, oportunidades, cotizaciones, proyectos y tickets |
| Técnico | Proyectos y tickets |

Los permisos se definen en dos lugares que deben coincidir: `@Roles(...)` en cada controlador de la API (la regla real) y `web/src/modulos.ts` (qué pestañas se muestran).

## Forma de trabajo

- Ramas: `main` (estable) ← `develop` (integración) ← `feature/<modulo>-<tarea>`.
- Commits con prefijo: `feat:`, `fix:`, `docs:`.
- Sprints de 2 semanas con un tablero en GitHub Projects (sección 2.5 del documento de ingeniería).

## Avance

**Sprint 1 · Inicio de sesión y roles**
- [x] Login con JWT, contraseñas cifradas con bcrypt y sesión de 8 horas (RF-01, RNF-03)
- [x] Permisos por rol validados en el servidor (RF-04, RNF-04)
- [x] Gestión de usuarios para el administrador (RF-03)
- [x] Bitácora de auditoría de inicios de sesión y cambios de usuarios (RF-40)
- [x] Pantallas de login, inicio, clientes y usuarios con el diseño Opción 2

**Sprint 2 · Clientes**
- [x] Alta y edición de clientes con validación del NIT guatemalteco (RF-05)
- [x] Varios contactos por empresa, con un contacto principal (RF-06)
- [x] Búsqueda por nombre, NIT o contacto y filtro por vendedor (RF-07)
- [x] Ficha 360° con historial de seguimiento (RF-08, RF-35)
- [x] Cada vendedor ve solo sus clientes; borrado lógico solo para gerencia

**Siguiente (resto del incremento 1)**
- [ ] Prospectos y endpoint público para el formulario del sitio web (RF-09 a RF-13)
- [ ] Recuperación de contraseña por correo (RF-02)
