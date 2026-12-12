import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { LeaderboardApiConsumer } from '../leaderboard-api-consumer';

type GameState = 'ready' | 'playing' | 'over';
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface Obstacle {
  x: number;
  w: number;
  h: number;
}

// Medidas del juego (en píxeles del canvas)
const WIDTH = 800;
const HEIGHT = 300;
const GROUND_Y = 250; // altura del suelo
const PLAYER_X = 80;
const PLAYER_SIZE = 36;
const GRAVITY = 0.65; // lo que baja la velocidad vertical en cada fotograma
const JUMP_SPEED = -13; // velocidad inicial del salto (negativa = hacia arriba)
const START_SPEED = 6;
const MAX_SPEED = 12;

// Minijuego tipo "endless runner": el personaje corre solo y hay que saltar los obstáculos.
// Cuando pierdes, el componente envía la puntuación a nuestra API con POST /api/scores.
@Component({
  imports: [RouterLink],
  selector: 'app-game',
  styleUrl: './game.css',
  templateUrl: './game.html',
  // Escucha el teclado en toda la ventana, no solo en el canvas
  host: { '(window:keydown)': 'onKeyDown($event)' },
})
export class Game {
  private leaderboardApiConsumer = inject(LeaderboardApiConsumer);
  private destroyRef = inject(DestroyRef);
  protected auth = inject(AuthService); // quién ha iniciado sesión (la plantilla lo lee)
  private canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  // Estado que se ve en la pantalla (signals, como en clase)
  protected state = signal<GameState>('ready');
  protected finalScore = signal(0);
  protected saveStatus = signal<SaveStatus>('idle');
  protected saveError = signal('');

  // Estado interno del juego. No son signals porque cambian en cada fotograma
  // y no queremos que Angular repinte la página 60 veces por segundo.
  private frameId = 0;
  private lastTime = 0;
  private startTime = 0;
  private durationSeconds = 0;
  private playerY = GROUND_Y - PLAYER_SIZE;
  private velocityY = 0;
  private obstacles: Obstacle[] = [];
  private speed = START_SPEED;
  private distance = 0;
  private nextSpawn = 0;
  private score = 0;

  constructor() {
    // Dibuja la pantalla inicial cuando el canvas ya existe en la página
    afterNextRender(() => {
      this.resetGame();
      this.draw();
    });
    // Si sales de la página, se para el bucle del juego
    this.destroyRef.onDestroy(() => cancelAnimationFrame(this.frameId));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    // Si estás escribiendo tu nombre, el espacio no debe hacer saltar al personaje
    if (event.target instanceof HTMLElement && event.target.tagName === 'INPUT') {
      return;
    }
    if (event.code === 'Space' || event.code === 'ArrowUp') {
      event.preventDefault(); // evita que la página haga scroll con el espacio
      this.action();
    }
  }

  // Una sola acción para teclado, clic y toque: empezar o saltar
  protected action(): void {
    if (this.state() === 'ready') {
      this.startGame();
    } else if (this.state() === 'playing') {
      this.jump();
    }
  }

  protected restart(): void {
    this.startGame();
  }

  // Envía la puntuación a la API. El jugador no se manda: la API lo saca del token,
  // que el interceptor añade solo a la petición.
  protected saveScore(): void {
    this.saveStatus.set('saving');
    this.leaderboardApiConsumer
      .submitScore({ score: this.finalScore(), durationSeconds: this.durationSeconds })
      .subscribe({
        next: () => this.saveStatus.set('saved'),
        error: (err: HttpErrorResponse) => {
          if (err.status === 401) {
            // Token caducado o cuenta borrada: se cierra la sesión para que vuelva a entrar
            this.auth.logout();
            this.saveError.set('Tu sesión ha caducado. Vuelve a entrar para guardar la puntuación.');
          } else if (err.status === 400) {
            this.saveError.set('La API ha rechazado los datos de la partida.');
          } else {
            this.saveError.set('No se ha podido guardar. ¿Está la API encendida?');
          }
          this.saveStatus.set('error');
        },
      });
  }

  // ---------- Lógica del juego ----------

  private startGame(): void {
    cancelAnimationFrame(this.frameId);
    this.resetGame();
    this.state.set('playing');
    this.startTime = performance.now();
    this.lastTime = this.startTime;
    this.frameId = requestAnimationFrame((now) => this.loop(now));
  }

  private resetGame(): void {
    this.playerY = GROUND_Y - PLAYER_SIZE;
    this.velocityY = 0;
    this.obstacles = [];
    this.speed = START_SPEED;
    this.distance = 0;
    this.nextSpawn = 400;
    this.score = 0;
    this.saveStatus.set('idle');
    this.saveError.set('');
  }

  private jump(): void {
    const onGround = this.playerY >= GROUND_Y - PLAYER_SIZE;
    if (onGround) {
      this.velocityY = JUMP_SPEED;
    }
  }

  // El bucle principal: actualizar, dibujar y pedir el siguiente fotograma
  private loop(now: number): void {
    // dt = cuántos "fotogramas de 60 Hz" han pasado, para que el juego vaya igual en pantallas de 60 y 144 Hz
    const dt = Math.min((now - this.lastTime) / (1000 / 60), 3);
    this.lastTime = now;

    this.update(dt);
    this.draw();

    if (this.state() === 'playing') {
      this.frameId = requestAnimationFrame((time) => this.loop(time));
    }
  }

  private update(dt: number): void {
    // Salto: la gravedad tira del personaje hacia abajo hasta que toca el suelo
    this.velocityY += GRAVITY * dt;
    this.playerY += this.velocityY * dt;
    if (this.playerY >= GROUND_Y - PLAYER_SIZE) {
      this.playerY = GROUND_Y - PLAYER_SIZE;
      this.velocityY = 0;
    }

    // Cuanto más lejos llegas, más rápido va (con un máximo)
    this.speed = Math.min(START_SPEED + this.distance / 2500, MAX_SPEED);
    this.distance += this.speed * dt;
    this.score = Math.floor(this.distance / 5);

    // Los obstáculos avanzan hacia la izquierda y se borran cuando salen de la pantalla
    for (const obstacle of this.obstacles) {
      obstacle.x -= this.speed * dt;
    }
    this.obstacles = this.obstacles.filter((obstacle) => obstacle.x + obstacle.w > 0);

    // Crear un obstáculo nuevo cuando toca (con distancia aleatoria entre ellos)
    this.nextSpawn -= this.speed * dt;
    if (this.nextSpawn <= 0) {
      this.obstacles.push({
        x: WIDTH,
        w: 20 + Math.random() * 20,
        h: 30 + Math.random() * 30,
      });
      this.nextSpawn = 280 + Math.random() * 240;
    }

    // Colisión: caja del personaje (un poco más pequeña, para ser justos) contra cada obstáculo
    const px = PLAYER_X + 4;
    const py = this.playerY + 4;
    const size = PLAYER_SIZE - 8;
    for (const obstacle of this.obstacles) {
      const top = GROUND_Y - obstacle.h;
      if (px < obstacle.x + obstacle.w && px + size > obstacle.x && py + size > top) {
        this.gameOver();
        return;
      }
    }
  }

  private gameOver(): void {
    cancelAnimationFrame(this.frameId);
    this.durationSeconds = Math.max(1, Math.round((performance.now() - this.startTime) / 1000));
    this.finalScore.set(this.score);
    this.state.set('over');
  }

  // ---------- Dibujo ----------
  // Los colores están escritos a mano porque el canvas no puede leer las variables CSS del tema.
  private draw(): void {
    const ctx = this.canvasRef().nativeElement.getContext('2d');
    if (!ctx) {
      return;
    }

    // Fondo y suelo
    ctx.fillStyle = '#10162f';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#2f3b7a';
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);

    // Obstáculos
    ctx.fillStyle = '#ee1515';
    for (const obstacle of this.obstacles) {
      ctx.fillRect(obstacle.x, GROUND_Y - obstacle.h, obstacle.w, obstacle.h);
    }

    // Personaje: un círculo amarillo con un ojo
    ctx.fillStyle = '#ffcb05';
    ctx.beginPath();
    ctx.arc(PLAYER_X + PLAYER_SIZE / 2, this.playerY + PLAYER_SIZE / 2, PLAYER_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10162f';
    ctx.beginPath();
    ctx.arc(PLAYER_X + PLAYER_SIZE * 0.7, this.playerY + PLAYER_SIZE * 0.4, 3, 0, Math.PI * 2);
    ctx.fill();

    // Puntuación
    ctx.fillStyle = '#e8eaf6';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${this.score} pts`, WIDTH - 20, 34);

    // Mensajes
    ctx.textAlign = 'center';
    if (this.state() === 'ready') {
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText('Pulsa ESPACIO o toca aquí para empezar', WIDTH / 2, 130);
    } else if (this.state() === 'over') {
      ctx.fillStyle = 'rgba(16, 22, 47, 0.7)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = '#ffcb05';
      ctx.font = 'bold 40px system-ui, sans-serif';
      ctx.fillText('Game over', WIDTH / 2, 140);
      ctx.fillStyle = '#e8eaf6';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(`${this.score} puntos`, WIDTH / 2, 176);
    }
  }
}
