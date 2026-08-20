# ─── Stage 1: Dependencias de desarrollo ─────────────────────
FROM node:20-alpine AS development

WORKDIR /app

# Copiar solo archivos de dependencias primero (cache de capas)
COPY package*.json ./

RUN npm install

# Copiar el resto del codigo fuente
COPY . .

# Exponer el puerto del servidor NestJS
EXPOSE 3000

# El comando de inicio es sobreescrito por docker-compose en dev
CMD ["npm", "run", "start:dev"]

# ─── Stage 2: Build de produccion ────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# ─── Stage 3: Imagen final de produccion ─────────────────────
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY package*.json ./

EXPOSE 3000

CMD ["node", "dist/main"]
