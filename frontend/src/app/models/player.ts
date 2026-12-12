// Una partida dentro del perfil de un jugador
export interface PlayerGame {
    value: number;
    durationSeconds: number;
    createdAt: string;
}

// Perfil de un jugador (respuesta de GET /api/players/:id)
export interface Player {
    id: string;
    name: string;
    memberSince: string;
    rank: number | null;
    bestScore: number;
    avgScore: number;
    games: number;
    totalSeconds: number;
    recentGames: PlayerGame[];
}
