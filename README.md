# Leaderboard per a un videojoc indie 2D

Plataforma web i rànquing en línia per a un videojoc de tipus *endless runner*. El joc envia la puntuació a una API quan acaba cada partida, i una web en Angular mostra el rànquing global, els perfils dels jugadors i estadístiques.

Treball individual de l’assignatura **Enginyeria de Llocs Web**.

- **Web desplegada:** https://treballfinal-eng-llocs-web-1.onrender.com
- Està en un pla gratuït: si fa una estona que no té visites, l’API triga prop d’un minut a despertar-se la primera vegada.

## Tecnologies

| Capa | Tecnologia |
| --- | --- |
| Frontend | Angular (components standalone, signals, RxJS, interceptors HTTP) |
| API | Node.js + Express |
| Persistència | MongoDB amb Mongoose |
| Autenticació | JWT (`jsonwebtoken`) i bcrypt (`bcryptjs`) |
| Contenidors | Docker i docker-compose, nginx per servir la web |
| CI | GitHub Actions |
| Desplegament | MongoDB Atlas, Render (API en Docker i web com a lloc estàtic) |

## Què fa

- Portada amb estadístiques globals (jugadors, partides, rècord, mitjana i partides en 24 hores).
- Rànquing global que s’actualitza sol cada 5 segons (*polling* amb RxJS).
- Perfil de cada jugador: posició, millor puntuació, mitjana i darreres partides.
- Minijoc en `<canvas>` (corre i salta obstacles) que envia la puntuació a l’API en acabar.
- Registre i inici de sessió: només un jugador identificat pot guardar puntuacions.

## Arquitectura

```
 Navegador (Angular + minijoc)
        │  HTTP/JSON  (/api/...)
        ▼
 nginx / regles de rewrite  ──►  API Express  ──►  MongoDB
                                  rutes → validació/autenticació → controladors → models
```

L’API està organitzada per capes, i cada fitxer té una sola responsabilitat:

```
backend/
├── src/
│   ├── server.js           arrencada (connexió a MongoDB i port)
│   ├── app.js              configuració d’Express (CORS, JSON, rutes, errors)
│   ├── config/db.js        connexió a MongoDB
│   ├── routes/             URL de l’API
│   ├── controllers/        lògica de cada endpoint
│   ├── models/             esquemes de Mongoose (Player, Score)
│   └── middleware/         requireAuth, validateScore, errorHandler, asyncHandler
├── scripts/seed.js         dades de demostració
└── test/                   tests amb node:test

leaderboard-web/src/app/
├── models/                 interfícies TypeScript de les dades de l’API
├── leaderboard-api-consumer.ts   servei HTTP amb els endpoints
├── auth.service.ts         sessió del jugador (signals + localStorage)
├── auth-interceptor.ts     afegeix el token a les peticions a l’API
├── home/  leaderboard-list/  leaderboard-item/  player-detail/  game/  login/  user-menu/
└── app.routes.ts           /, /leaderboard, /players/:id, /play, /login
```

## Contracte de l’API

Totes les rutes comencen per `/api`. Les peticions i les respostes són JSON.

| Mètode i ruta | Autenticació | Cos / paràmetres | Respostes |
| --- | --- | --- | --- |
| `POST /auth/register` | No | `{ name, password }` | `201` amb `{ token, player }`, `400` dades no vàlides, `409` nom en ús |
| `POST /auth/login` | No | `{ name, password }` | `200` amb `{ token, player }`, `400` dades no vàlides, `401` credencials incorrectes |
| `POST /scores` | **Bearer token** | `{ score, durationSeconds? }` | `201` amb la partida creada, `400` dades no vàlides, `401` sense token o token no vàlid |
| `GET /leaderboard` | No | `?limit=` d’1 a 100 (10 per defecte) | `200` amb la llista: `rank`, `playerId`, `name`, `bestScore`, `games` |
| `GET /players/:id` | No | `:id` del jugador | `200` amb el perfil, `400` id no vàlid, `404` no existeix |
| `GET /stats` | No | — | `200` amb `totalGames`, `totalPlayers`, `avgScore`, `topScore`, `gamesLast24h` |
| `GET /health` | No | — | `200` amb `{ "status": "ok" }` |

Les respostes d’error tenen la forma `{ "error": "missatge", "details": [...] }`.

Per guardar una puntuació, el client envia la capçalera `Authorization: Bearer <token>`. El jugador **no** va al cos: l’API l’obté del token.

## Model de dades

**`players`**

| Camp | Tipus | Notes |
| --- | --- | --- |
| `name` | String | Únic, de 2 a 24 caràcters |
| `passwordHash` | String | Hash bcrypt; `select: false`, per tant les consultes no el retornen per defecte. Els jugadors del seed no en tenen |
| `createdAt`, `updatedAt` | Date | Automàtics |

**`scores`** (un document per partida jugada)

| Camp | Tipus | Notes |
| --- | --- | --- |
| `player` | ObjectId | Referència a `players` |
| `value` | Number | Puntuació |
| `durationSeconds` | Number | Durada de la partida |
| `createdAt`, `updatedAt` | Date | Automàtics |

Es guarden **totes** les partides, no només la millor de cada jugador, per poder calcular estadístiques (mitjana, partides per dia). El rànquing s’obté amb una *aggregation pipeline* (`$group` → `$sort` → `$limit` → `$lookup` → `$project`). `scores` té índexs sobre `value`, `createdAt` i `player`.

## Seguretat

Implementat:

- Contrasenyes guardades només com a hash bcrypt, mai en clar.
- Autenticació amb JWT signat; el middleware `requireAuth` protegeix `POST /scores`.
- La identitat del jugador surt del token, no del cos de la petició: ningú pot guardar punts en nom d’un altre.
- Validació de totes les dades que arriben (tipus, rang i longitud) abans del controlador.
- Mateix missatge d’error si falla el nom o la contrasenya, per no revelar quins noms existeixen.
- Límit de mida del cos de les peticions (10 KB) i CORS restringit a l’origen de la web.
- Secrets (`JWT_SECRET`, `MONGODB_URI`) en variables d’entorn, fora del repositori.
- HTTPS en el desplegament.

Limitacions conegudes:

- No hi ha límit de peticions (*rate limiting*), per exemple per al login.
- Un jugador identificat encara podria enviar una puntuació falsa dins del rang permès, perquè el càlcul de la puntuació es fa al client.
- El token es guarda a `localStorage`, que és vulnerable si hi hagués una vulnerabilitat XSS.
- A Atlas es permet l’accés des de qualsevol IP perquè el pla gratuït de Render no té IP fixa.

## Com executar-ho

### Opció A: tot amb Docker (la més senzilla)

Requisit: Docker Desktop.

```bash
cp .env.example .env              # a l’arrel; posa un JWT_SECRET llarg
docker compose up -d --build
docker compose exec api node scripts/seed.js   # dades de demostració
```

Obre http://localhost:8080.

### Opció B: mode desenvolupament

Requisits: Node.js 22 i MongoDB (per exemple `docker compose up -d mongo`).

```bash
# API
cd backend
cp .env.example .env              # edita JWT_SECRET
npm install
npm run seed
npm run dev                       # http://localhost:3000

# Web (altra terminal)
cd leaderboard-web
npm install
ng serve                          # http://localhost:4200
```

Amb `ng serve` la web fa servir l’API de `localhost:3000`. En qualsevol altre cas fa servir la ruta `/api`, que un servidor al davant (nginx o les regles de rewrite de Render) reenvia a l’API.

### Variables d’entorn de l’API

| Variable | Descripció |
| --- | --- |
| `MONGODB_URI` | Cadena de connexió a MongoDB |
| `JWT_SECRET` | Clau per signar els tokens (obligatòria) |
| `JWT_EXPIRES_IN` | Durada de la sessió, per exemple `7d` |
| `CORS_ORIGIN` | Origen permès per a CORS |
| `PORT` | Port (3000 per defecte) |

## Tests i integració contínua

```bash
cd backend && npm test            # tests de validació i d’autenticació
cd leaderboard-web && ng test     # tests dels components
```

El workflow de `.github/workflows/ci.yml` executa els tests del backend, compila Angular i construeix les imatges Docker a cada push i a cada pull request.

## Desplegament

- **Base de dades:** MongoDB Atlas (pla gratuït).
- **API:** Render, com a servei web amb Docker (`backend/Dockerfile`).
- **Web:** Render, com a lloc estàtic. Dues regles de rewrite: `/api/*` cap a l’API i `/*` cap a `/index.html` per a les rutes d’Angular.

## Dades de demostració

L’script `backend/scripts/seed.js` crea 60 jugadors fictícios amb noms de Pokémon i unes 500 partides repartides en els darrers 14 dies. Aquests jugadors no tenen contrasenya, així que no s’hi pot iniciar sessió.

## Autor

Daniel Sánchez Carrillo