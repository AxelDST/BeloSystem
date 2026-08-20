# Informe de Configuración Inicial — BeloSystem

> **Fecha:** 20 de agosto de 2026
> **Versión Node.js:** v24.19.0 | **npm:** v11.17.0

---

## 1. Resumen ejecutivo

Se configuró el repositorio `BeloSystem` como un **monorepo** (un único repositorio con dos proyectos independientes: `backend/` y `frontend/`), implementando el stack tecnológico definido en `Stack Tecnologico.md`. Ambos proyectos compilan sin errores y están listos para comenzar a desarrollar funcionalidades.

---

## 2. Estructura de directorios creada

```
BeloSystem/
├── .gitignore                   ← Ignorados globales del monorepo
├── docker-compose.yml           ← Orquestador de contenedores (3 servicios)
├── README.md
├── Docs/
│   ├── Stack Tecnologico.md
│   ├── Pruebas y CI CD.md
│   ├── Documento ERS.md
│   └── Informe de Configuracion.md   ← este archivo
│
├── backend/                     ← Proyecto NestJS
│   ├── .env.example             ← Plantilla de variables de entorno
│   ├── .gitignore               ← Ignorados específicos del backend
│   ├── Dockerfile               ← Imagen multistage (dev + prod)
│   ├── prisma.config.ts         ← Configuración de Prisma v7
│   ├── prisma/
│   │   └── schema.prisma        ← Esquema de la BD (User, RefreshToken, AuditLog)
│   └── src/
│       ├── main.ts              ← Bootstrap de NestJS (CORS, ValidationPipe, prefijo /api)
│       ├── app.module.ts        ← Módulo raíz (ConfigModule + PrismaModule)
│       ├── prisma/              ← Capa de acceso a datos
│       │   ├── prisma.module.ts ← Módulo global de BD
│       │   └── prisma.service.ts← Servicio que extiende PrismaClient
│       ├── modules/             ← Módulos de dominio (a desarrollar)
│       │   ├── auth/            ← Autenticación JWT + Refresh Tokens
│       │   ├── users/           ← Gestión de usuarios y roles (RBAC)
│       │   └── audit/           ← Registro de auditoría
│       └── common/              ← Código compartido entre módulos
│           ├── guards/          ← Guards de autenticación/autorización
│           ├── interceptors/    ← Interceptores (auditoría, transformación)
│           ├── decorators/      ← Decoradores personalizados (@Roles, @CurrentUser)
│           ├── filters/         ← Filtros de excepciones globales
│           ├── pipes/           ← Pipes de validación/transformación
│           └── dto/             ← DTOs compartidos entre módulos
│
└── frontend/                    ← Proyecto React + Vite
    ├── .env.example             ← Plantilla de variables de entorno
    ├── .gitignore               ← Ignorados específicos del frontend
    ├── Dockerfile               ← Imagen multistage (dev + prod con nginx)
    ├── components.json          ← Configuración de shadcn/ui
    ├── vite.config.ts           ← Vite: Tailwind CSS, alias @, proxy /api
    ├── tsconfig.app.json        ← TypeScript: alias @/* → src/*
    └── src/
        ├── index.css            ← Tailwind CSS v4 + tokens de diseño (claro/oscuro)
        ├── lib/
        │   └── utils.ts         ← Función cn() (clsx + tailwind-merge)
        ├── components/
        │   ├── ui/              ← Componentes shadcn/ui (se agregan con: npx shadcn add)
        │   ├── layout/          ← Layout, Navbar, Sidebar, Footer
        │   └── forms/           ← Formularios reutilizables
        ├── pages/               ← Vistas/páginas (Login, Dashboard, etc.)
        ├── hooks/               ← Hooks personalizados (useAuth, useFetch, etc.)
        ├── services/            ← Clientes HTTP hacia el backend (axios/fetch)
        ├── store/               ← Estado global (Zustand o Context API)
        └── types/               ← Tipos TypeScript compartidos
```

---

## 3. Justificación de cada decisión

### 3.1 Estructura de monorepo

**¿Por qué un monorepo?**
El backend y el frontend son proyectos separados pero del mismo sistema. Un monorepo los mantiene en el mismo repositorio de Git, lo que facilita:
- Hacer cambios coordinados entre backend y frontend en un solo commit.
- Compartir tipos TypeScript entre ambos proyectos en el futuro.
- Un único `docker-compose.yml` que levanta todo el sistema.
- Un único historial de Git para trazar cambios del sistema completo.

**Alternativa descartada:** Un repositorio por proyecto (polyrepo) — más complejo de mantener en equipos pequeños.

---

### 3.2 Backend: NestJS + TypeScript

**¿Qué es NestJS?**
NestJS es un framework de Node.js para construir servidores HTTP. Usa una arquitectura modular inspirada en Angular: cada funcionalidad se organiza en un "módulo" con su controlador, servicio y tests. TypeScript es el lenguaje de trabajo.

**Estructura de módulos en NestJS:**

```
Un módulo NestJS tiene tres capas:
┌─────────────────────────────────────────┐
│  Controller (app.controller.ts)         │
│  → Recibe peticiones HTTP (GET, POST...) │
│  → Delega lógica al Service             │
├─────────────────────────────────────────┤
│  Service (app.service.ts)               │
│  → Contiene la lógica de negocio        │
│  → Llama a la base de datos via Prisma  │
├─────────────────────────────────────────┤
│  Module (app.module.ts)                 │
│  → Registra y conecta Controller+Service│
└─────────────────────────────────────────┘
```

**Estructura de carpetas del backend:**

| Carpeta | Propósito |
|---------|-----------|
| `src/modules/auth/` | Todo lo relacionado con login, registro y tokens JWT |
| `src/modules/users/` | CRUD de usuarios, asignación de roles (RBAC) |
| `src/modules/audit/` | Servicio de auditoría, queries a `audit_log` |
| `src/common/guards/` | `JwtAuthGuard`, `RolesGuard` — controlan quién puede acceder a cada endpoint |
| `src/common/interceptors/` | `AuditInterceptor` — registra automáticamente eventos críticos |
| `src/common/decorators/` | `@Roles(Role.ADMIN)`, `@CurrentUser()` — facilitan la lectura del código |
| `src/common/filters/` | `HttpExceptionFilter` — formatea errores de forma consistente |
| `src/common/pipes/` | `ParseIntPipe`, validaciones personalizadas |
| `src/common/dto/` | DTOs de paginación, respuestas estándar, compartidos entre módulos |
| `src/prisma/` | `PrismaService` (acceso a BD) + `PrismaModule` (disponible globalmente) |

---

### 3.3 Base de datos: PostgreSQL + Prisma ORM

**¿Por qué PostgreSQL?**
Sistema de base de datos relacional, robusto y gratuito. Soporta transacciones ACID, JSON, y tiene excelente soporte de la comunidad.

**¿Por qué Prisma?**
Prisma es el ORM (Object-Relational Mapper) que traduce objetos TypeScript a consultas SQL. Sus ventajas principales:
1. **Esquema tipado:** `schema.prisma` define los modelos y Prisma genera tipos TypeScript automáticamente.
2. **Migraciones versionadas:** `prisma migrate dev` crea archivos SQL de migración que se versionan en Git, dando trazabilidad de todos los cambios en la BD.
3. **Prisma Studio:** interfaz visual para explorar la BD durante desarrollo.

**Modelos base creados:**

| Modelo | Descripción |
|--------|-------------|
| `User` | Usuario del sistema con roles (ADMIN, CAJERO, VENDEDOR, SUPERVISOR) |
| `RefreshToken` | Tokens de renovación de sesión, permite revocar sesiones comprometidas |
| `AuditLog` | Registro inalterable de eventos críticos (login, ventas, cambios de precio, etc.) |

**Particularidad de Prisma v7:**
La versión 7 (la más reciente al momento de la configuración) cambió la forma de configurar la URL de conexión: ya no va en `schema.prisma` sino en `prisma.config.ts`. Además requiere `moduleFormat = "cjs"` para compatibilidad con NestJS (que usa CommonJS).

---

### 3.4 Frontend: React + Vite + TypeScript

**¿Por qué Vite?**
Vite es la herramienta de build para el frontend. A diferencia del antiguo Create React App (CRA), Vite arranca en milisegundos usando ES Modules nativos del navegador durante desarrollo, sin necesidad de transpilar todo el código.

**Estructura de carpetas del frontend:**

| Carpeta | Propósito |
|---------|-----------|
| `src/components/ui/` | Componentes de shadcn/ui (Button, Input, Card, Dialog, etc.) Se agregan con `npx shadcn add [componente]` |
| `src/components/layout/` | Navbar, Sidebar, Footer — estructuras que se repiten en todas las páginas |
| `src/components/forms/` | Formularios completos (LoginForm, ProductForm) que combinan componentes `ui/` |
| `src/pages/` | Cada archivo es una vista/página completa (LoginPage, DashboardPage, etc.) |
| `src/hooks/` | Hooks de React personalizados (`useAuth`, `useLocalStorage`, `usePagination`) |
| `src/services/` | Funciones que llaman al backend (peticiones HTTP). Separan la lógica de red de los componentes |
| `src/store/` | Estado global de la aplicación (usuario autenticado, configuración global) |
| `src/types/` | Interfaces y tipos TypeScript compartidos (User, Product, etc.) |
| `src/lib/utils.ts` | Función `cn()` requerida por shadcn/ui |

---

### 3.5 UI: shadcn/ui + Tailwind CSS

**¿Qué es Tailwind CSS?**
Framework de CSS "utility-first": en vez de escribir clases CSS personalizadas, se usan clases predefinidas directamente en el HTML. Ejemplo: `className="flex items-center gap-4 p-6 bg-white rounded-lg shadow"`.

**¿Qué es shadcn/ui?**
No es una librería de componentes en el sentido tradicional — es una colección de componentes que se **copian directamente al código fuente** del proyecto. Esto significa:
- Los componentes viven en `src/components/ui/` y son completamente modificables.
- Se agregan individualmente: `npx shadcn add button` copia `button.tsx` al proyecto.
- Son accesibles (ARIA), estéticos y construidos sobre Radix UI.

**Archivos de configuración:**
- `components.json` — indica a la CLI dónde poner componentes, qué CSS usar y cuáles son los aliases de rutas.
- `src/index.css` — define los tokens de diseño (colores, radios) como variables CSS para modo claro y oscuro.

---

### 3.6 Autenticación: JWT + Refresh Tokens

La autenticación funcionará en dos fases (se implementará en `modules/auth/`):

```
Login exitoso
    ↓
Servidor genera:
  - Access Token (JWT de corta vida, 15 min)
  - Refresh Token (larga vida, 7 días, guardado en BD)
    ↓
Cliente guarda ambos tokens
    ↓
Peticiones HTTP: Authorization: Bearer <access_token>
    ↓
Si el access token expira → usa el refresh token para obtener uno nuevo
    ↓
Si el refresh token es revocado (por logout o sospecha) → sesión cerrada
```

Los guards en `src/common/guards/` (`JwtAuthGuard`, `RolesGuard`) protegerán automáticamente los endpoints.

---

### 3.7 Docker + Docker Compose

El `docker-compose.yml` define tres servicios:

| Servicio | Imagen | Puerto | Función |
|----------|--------|--------|---------|
| `db` | `postgres:16-alpine` | 5432 | Base de datos PostgreSQL |
| `backend` | Build local (Dockerfile) | 3000 | API REST de NestJS |
| `frontend` | Build local (Dockerfile) | 5173 | Dev server de Vite |

**¿Para qué sirve Docker aquí?**
Docker permite que cualquier miembro del equipo (o cualquier máquina) levante el sistema completo con un solo comando, sin necesidad de instalar PostgreSQL localmente ni configurar nada manualmente:

```bash
docker compose up -d
```

Los Dockerfiles son **multistage** (tienen una etapa `development` y una `production`), lo que permite usar el mismo archivo para desarrollo (con hot-reload) y para construir la imagen de producción.

---

### 3.8 .gitignore

Se configuraron tres niveles de ignore:

| Archivo | Cubre |
|---------|-------|
| `/.gitignore` (raíz) | `node_modules`, `dist`, `.env`, archivos de IDE, Prisma AI tools |
| `/backend/.gitignore` | `.env`, `dist/`, `src/generated/` (cliente Prisma generado), herramientas IA |
| `/frontend/.gitignore` | `.env`, `dist/` (generado por Vite) |

**Regla más importante:** Los archivos `.env` **nunca** se versionen — contienen contraseñas y secretos. En su lugar existen archivos `.env.example` que se versionan como plantilla.

---

## 4. Pasos para comenzar a desarrollar

### Levantar el entorno completo con Docker

```bash
# 1. Copiar las plantillas de variables de entorno
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. Levantar los servicios
docker compose up -d

# 3. Ejecutar la primera migración de BD
docker compose exec backend npx prisma migrate dev --name init
```

### Levantar solo en local (sin Docker)

```bash
# 1. Iniciar PostgreSQL (puede estar en Docker solo)
docker compose up db -d

# 2. Backend
cd backend
cp .env.example .env   # editar DATABASE_URL
npx prisma migrate dev --name init
npm run start:dev      # arranca en http://localhost:3000/api

# 3. Frontend (otra terminal)
cd frontend
cp .env.example .env
npm run dev            # arranca en http://localhost:5173
```

### Agregar un componente de shadcn/ui

```bash
cd frontend
npx shadcn add button
npx shadcn add input
npx shadcn add card
# El componente aparecerá en src/components/ui/
```

### Crear un nuevo módulo de NestJS

```bash
cd backend
npx nest generate module modules/products
npx nest generate controller modules/products
npx nest generate service modules/products
```

---

## 5. Versiones instaladas

| Tecnología | Versión |
|------------|---------|
| Node.js | v24.19.0 |
| npm | v11.17.0 |
| NestJS CLI | @nestjs/cli@latest |
| NestJS Core | ^11.x |
| TypeScript (backend) | ~5.9.x |
| Prisma | 7.9.1 |
| React | ^19.x |
| Vite | ^8.2.x |
| TypeScript (frontend) | ~5.9.x |
| Tailwind CSS | v4 (plugin @tailwindcss/vite) |
| PostgreSQL (Docker) | 16-alpine |

---

## 6. Sobre CI/CD y testing

Se revisó el documento `Pruebas y CI CD.md`. Las herramientas mencionadas (Jest, Supertest, Vitest, React Testing Library, Playwright, ESLint) **no se instalaron en esta etapa** porque:

1. Su configuración óptima depende del código que se escriba (fixtures de test, mocks de Prisma, etc.).
2. Agregarlas ahora sin código que testear agrega complejidad innecesaria al setup inicial.
3. Jest ya viene preconfigurado por NestJS CLI (`package.json` del backend).
4. Vitest se puede agregar al frontend con un solo comando cuando se necesite.

**El documento de CI/CD queda como hoja de ruta para una etapa posterior del desarrollo.**

---

## 7. Commit inicial

```
hash: c6c4b83
mensaje: chore: setup inicial del proyecto
archivos: 64 archivos agregados
```

---

*Informe generado automáticamente durante la configuración del proyecto BeloSystem — 20/08/2026*
