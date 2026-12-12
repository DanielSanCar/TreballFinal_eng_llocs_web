import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LeaderboardList } from './leaderboard-list';

describe('LeaderboardList', () => {
  let component: LeaderboardList;
  let fixture: ComponentFixture<LeaderboardList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaderboardList],
      // HttpClient de pruebas: no hace peticiones reales a la API
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LeaderboardList);
    component = fixture.componentInstance;
    // Aquí NO se usa whenStable(): el polling mantiene un temporizador siempre activo
    // y whenStable() podría quedarse esperando para siempre.
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
