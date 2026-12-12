# Imagen de la web en DOS etapas:
#   1. "build": compila Angular con Node (esta etapa pesa mucho y se descarta).
#   2. nginx: sirve solo los archivos ya compilados (la imagen final es pequeña).
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Angular deja el resultado en dist/<nombre-del-proyecto>/browser
COPY --from=build /app/dist/leaderboard-web/browser /usr/share/nginx/html
EXPOSE 80
