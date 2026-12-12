// Datos que se envían a POST /api/auth/login y /api/auth/register
export interface Credentials {
    name: string;
    password: string;
}

// El jugador que ha iniciado sesión
export interface AuthUser {
    id: string;
    name: string;
}

// Respuesta de login y register: el token JWT y los datos del jugador
export interface AuthResponse {
    token: string;
    player: AuthUser;
}
