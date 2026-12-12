# Imagen de la API. Cada línea es una "capa" que Docker guarda en caché.
FROM node:22-alpine

WORKDIR /app

# Primero solo los package*.json: si no cambian, Docker reutiliza la capa de npm ci
# y no vuelve a instalar las dependencias en cada build.
COPY package*.json ./
RUN npm ci --omit=dev

# Después, el código
COPY src ./src
COPY scripts ./scripts

ENV NODE_ENV=production
EXPOSE 3000

# No ejecutar como root dentro del contenedor (buena práctica de seguridad)
USER node

CMD ["node", "src/server.js"]
