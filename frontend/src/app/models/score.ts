// Cuerpo que se envía a POST /api/scores al terminar una partida.
// El jugador ya no va aquí: la API lo saca del token de la sesión.
export interface NewScore {
    score: number;
    durationSeconds: number;
}

// Respuesta de POST /api/scores (201)
export interface ScoreCreated {
    id: string;
    player: { id: string; name: string };
    score: number;
    createdAt: string;
}
