import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LeaderboardItem } from './leaderboard-item';

describe('LeaderboardItem', () => {
  let component: LeaderboardItem;
  let fixture: ComponentFixture<LeaderboardItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaderboardItem],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LeaderboardItem);
    component = fixture.componentInstance;
    // El input es obligatorio, así que hay que darle un valor antes de renderizar
    fixture.componentRef.setInput('entry', {
      rank: 1,
      playerId: 'abc123',
      name: 'Jugador de prueba',
      bestScore: 4200,
      games: 7,
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
