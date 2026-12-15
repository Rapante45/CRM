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

| GET | `/api/prospectos?estado=ABIERTOS&buscar=&vendedorId=` | Admin, gerente, vendedor** | Bandeja de prospectos con conteo por estado |
| GET | `/api/prospectos/:id` | Admin, gerente, vendedor** | Ficha del prospecto con historial |
| POST | `/api/prospectos` | Admin, gerente, vendedor | Registra un prospecto (WhatsApp, llamada, referido…) |
| PATCH | `/api/prospectos/:id` | Admin, gerente, vendedor** | Califica (estado), edita o reasigna (solo gerencia) |
| POST | `/api/prospectos/:id/actividades` | Admin, gerente, vendedor** | Registra seguimiento |
| POST | `/api/prospectos/:id/convertir` | Admin, gerente, vendedor** | Lo convierte en cliente (nuevo o existente) y abre una oportunidad |
| POST | `/api/public/prospectos` | Pública | Formulario "Solicitar info" del sitio web |

\* El vendedor solo ve y modifica **sus** clientes; gerente y administrador ven todos.
\*\* El vendedor ve sus prospectos y los que aún no tienen dueño (al atender uno sin dueño, se lo queda).

## Sitio web

La carpeta `integracion-sitio/` tiene el script que conecta el formulario de techworldgt.com con el CRM, una página de prueba y las instrucciones (`integracion-sitio/README.md`).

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

**Sprint 3 · Prospectos**
- [x] Formulario del sitio web crea prospectos, con campo trampa y límite por IP (RF-09)
- [x] Registro manual de prospectos por WhatsApp, llamada, referido, etc. (RF-10)
- [x] Asignación automática al vendedor con menos carga y reasignación por gerencia (RF-11)
- [x] Calificación por estados y seguimiento (RF-12)
- [x] Conversión a cliente nuevo o existente, con oportunidad y traspaso del historial (RF-13)

**Pendiente del incremento 1**
- [ ] Recuperación de contraseña por correo (RF-02); requiere configurar el correo SMTP de Techworld
