# Guía del proyecto: plataforma web y leaderboard para un videojuego indie 2D

Trabajo individual. Stack: **Angular** (frontend) + **Express** (API) + **MongoDB** (base de datos).
Fecha de entrega: _[pendiente: apúntala aquí]_. Ve marcando las casillas a medida que avances.

---

## Cómo encaja con el temario

| Bloque | Qué se demuestra en el proyecto |
|---|---|
| 1. Internet, cliente-servidor, HTTP | El juego es un cliente que hace un `POST` al servidor; la web Angular es otro cliente que hace `GET`. Códigos de estado (201, 400, 404), cabeceras, JSON. |
| 2. Frontend (HTML, CSS, JS, Angular) | Web promocional, ranking, perfil de jugador y minijuego en JavaScript. |
| 3. Backend (APIs, arquitectura, HTTPS, Express, BD, MongoDB) | API REST por capas (rutas → controladores → modelos), validación, MongoDB con agregaciones, HTTPS. |
| 4. DevOps, cloud, metodologías ágiles | Despliegue en la nube, CI/CD y organización por sprints. |

---

## Fases

### Fase 0 · Preparar el entorno (1 día)
- [ x] Instalar **Node.js LTS** (`node -v` y `npm -v` deben funcionar).
- [ x] Crear una cuenta gratuita en **MongoDB Atlas** y un clúster gratis (o instalar MongoDB Community en local).
- [ x] Instalar **Postman** (o usar la extensión REST Client de VS Code).
- [ x] Crear un repositorio en **GitHub** y trabajar con ramas (una por fase).
- [ x] Decidir el tema: **Pokémon** o **Star Wars**.

### Fase 1 · Backend base (ya hecho, está en `backend/`)
Estructura por capas, que es el patrón de arquitectura que explicarás (similar a MVC sin vistas):

```
backend/
├── src/
│   ├── server.js            arranca el servidor y conecta con MongoDB
│   ├── app.js               configura Express (CORS, JSON, rutas, errores)
│   ├── config/db.js         conexión a MongoDB
│   ├── routes/index.js      define las URLs de la API
│   ├── controllers/         lógica de cada endpoint
│   ├── models/              esquemas de Mongoose (Player, Score)
│   └── middleware/          validación, errores, asyncHandler
└── scripts/seed.js          datos de prueba
```

Endpoints:

| Método y URL | Quién lo usa | Qué hace |
|---|---|---|
| `POST /api/scores` | El juego | Guarda una partida. Body: `{ "playerName": "...", "score": 1234, "durationSeconds": 60 }` |
| `GET /api/leaderboard?limit=10` | Angular | Ranking global (mejor puntuación de cada jugador) |
| `GET /api/players/:id` | Angular | Perfil: mejor y media de puntuación, posición, últimas partidas |
| `GET /api/stats` | Angular | Partidas totales, jugadores, media, récord, partidas en 24 h |
| `GET /api/health` | Tú | Comprobar que el servidor está vivo |

### Fase 2 · Arrancar y probar la API (1 día)
```bash
cd backend
npm install
cp .env.example .env        # y pon tu MONGODB_URI (Atlas o local)
npm run seed                # 60 jugadores de prueba (o: node scripts/seed.js starwars)
npm run dev                 # API en http://localhost:3000
```
- [ ] `GET http://localhost:3000/api/health` devuelve `{"status":"ok"}`.
- [ ] `GET /api/leaderboard` devuelve el ranking del seed.
- [ ] `GET /api/players/<un id del ranking>` devuelve el perfil.
- [ ] `POST /api/scores` con Postman crea una partida y el jugador sube en el ranking.
- [ ] Probar los errores: score negativo → 400, id mal formado → 400, id inexistente → 404.
- [ ] Guardar la colección de Postman: servirá de prueba en la memoria.

### Fase 3 · Frontend Angular (la fase más larga, 1-2 semanas)
La estructura sigue el ejemplo de Pokémon de clase. Ya está en `frontend/src/app/`:

```
src/app/
├── models/                          interfaces (como pokemon.ts)
│   ├── leaderboard-entry.ts
│   ├── player.ts
│   └── global-stats.ts
├── leaderboard-api-consumer.ts      servicio con HttpClient (como PokemonApiConsumer)
├── leaderboard-list/                carga el ranking (polling cada 5 s)
├── leaderboard-item/                una fila del ranking (como PokemonListItem)
├── player-detail/                   perfil del jugador (como PokemonDetail)
├── home/                            portada promocional + estadísticas globales
├── app.ts / app.html / app.css      raíz con la barra de navegación
└── app.routes.ts                    /, /leaderboard, /players/:id
```

Cómo ponerlo en marcha:
```bash
ng new leaderboard-web          # routing: sí · estilos: CSS · SSR: no
cd leaderboard-web
# copia el contenido de frontend/src/ de este proyecto encima de src/ (sobrescribe app.* y styles.css)
```
Y en `src/app/app.config.ts` añade `provideHttpClient()` a la lista `providers` (y su import de `@angular/common/http`), si no, `HttpClient` no funcionará. Después, `ng serve` (con la API arrancada).

- [ ] Proyecto creado y archivos copiados; `ng serve` compila sin errores.
- [ ] Portada: cambiar "Nombre del juego" por el nombre real y añadir descripción, arte o capturas.
- [ ] Ranking: se ve la lista, se actualiza sola cada 5 s y al hacer clic abre el perfil.
- [ ] Perfil: muestra posición, mejor puntuación, media, partidas y últimas partidas.
- [ ] Diseño con tema (colores en `app.css`, tipografía, estados de carga y error). Aquí se nota el trabajo de CSS.
- [ ] `ng test` pasa (los `.spec.ts` ya van preparados con HttpClient de pruebas).

### Fase 4 · El minijuego (3-4 días)
- [ ] Un endless runner sencillo con `<canvas>` y JavaScript: un personaje que salta obstáculos, y la puntuación sube con el tiempo.
- [ ] Al chocar: pedir el nombre del jugador y hacer `fetch('http://localhost:3000/api/scores', { method: 'POST', ... })`.
- [ ] Integrarlo en la web Angular (ruta `/jugar`) o dejarlo como página aparte.
- [ ] Alternativa si vas justo de tiempo: simular partidas con Postman y un pequeño script.

### Fase 5 · Extras para subir nota (elige los que te dé tiempo)
- [ ] Autenticación con **JWT + bcrypt** (registro y login; cada jugador solo envía sus scores).
- [ ] **Anti-trampas**: rate limiting (`express-rate-limit`) y firma HMAC de las peticiones del juego.
- [ ] Más **agregaciones**: media por día, evolución de un jugador, percentiles.
- [ ] **Socket.IO** para que el ranking se actualice al instante en vez de por polling.
- [ ] Gráficas con **Chart.js** y guards/interceptors en Angular.
- [ ] Tests de la API (Jest + Supertest) y documentación con Swagger.

### Fase 6 · Despliegue y DevOps (3-4 días, bloque 4)
- [ ] Base de datos en **MongoDB Atlas**.
- [ ] API en **Render** (o similar) y frontend en **Vercel/Netlify**, ambos con HTTPS.
- [ ] Variables de entorno en el hosting (nunca subas el `.env` a GitHub).
- [ ] **Dockerfile** para la API y, si te da tiempo, **GitHub Actions** (instalar, probar y desplegar al hacer push).
- [ ] Organizar el trabajo con sprints (tablero de GitHub Projects o Trello) y capturarlo para la memoria.

### Fase 7 · Memoria y presentación (3-4 días)
- [ ] Explicar la arquitectura con un diagrama: juego/Angular → API Express → MongoDB.
- [ ] Justificar decisiones: por qué guardar todas las partidas, por qué agregaciones, por qué validar en el servidor.
- [ ] Documentar los endpoints y poner ejemplos de peticiones y respuestas.
- [ ] Preparar la demo en directo: jugar una partida y ver cómo sube en el ranking.
- [ ] README del repositorio con instrucciones para ejecutarlo.

---

## Plan orientativo por semanas
Ajústalo a tu fecha de entrega real.

| Semana | Objetivo |
|---|---|
| 1 | Fases 0, 1 y 2: entorno, API funcionando, datos de prueba |
| 2 | Fase 3: Angular (servicio, rutas, ranking y perfil) |
| 3 | Fase 3 (diseño y polling) + Fase 4 (minijuego) |
| 4 | Fases 5 y 6: extras y despliegue |
| 5 | Fase 7: memoria, revisión final y ensayo de la demo |

## Consejos
- Haz commits pequeños y con mensajes claros: el historial de Git también demuestra el trabajo.
- Termina cada fase y comprueba que funciona antes de empezar la siguiente.
- Si algo falla, copia el error completo y pregúntame; así lo resolvemos rápido.
