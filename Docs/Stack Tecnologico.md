
#  Resumen del stack propuesto

| Capa | Tecnología | Rol principal |
| :---- | :---- | :---- |
| **Backend** | Node.js \+ NestJS \+ TypeScript | API REST, lógica de negocio, RBAC, auditoría |
| **Base de datos** | PostgreSQL \+ Prisma | Persistencia relacional y migraciones versionadas |
| **Frontend** | React \+ Vite \+ TypeScript  | Interfaz de usuario responsive e instalable |
| **UI / Estilos** | shadcn/ui \+ Tailwind CSS | Componentes accesibles y diseño pulido |
| **Autenticación** | JWT \+ Refresh Tokens | Sesión segura y control de acceso por roles |
| **Auditoría** | Tabla audit\_log \+ interceptores NestJS | Trazabilidad de eventos críticos (log inalterable) |
| **Despliegue** | Docker \+ Docker Compose | Entorno reproducible para desarrollo y demo |
