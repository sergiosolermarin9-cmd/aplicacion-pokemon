import { Component, OnInit, inject, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PokemonService } from '../../services/pokemon.service';

interface Option {
  id: number;
  name: string;
}

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './game.component.html',
  styleUrl: './game.component.css'
})
export class GameComponent implements OnInit {

  private pokemonService = inject(PokemonService);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  // Estado del juego
  targetPokemon: any = null;
  options: Option[] = [];
  isRevealed: boolean = false;
  userGuessedCorrectly: boolean = false;
  isLoading: boolean = false;

  // 🎮 Nuevas variables de puntuación y vidas
  score: number = 0;
  highScore: number = 0;
  lives: number = 3;
  isGameOver: boolean = false;

  ngOnInit() {
    this.loadHighScore();
    this.startNewGame();
  }

  loadHighScore() {
    const savedHighScore = localStorage.getItem('pokemon_game_highscore');
    if (savedHighScore) {
      this.highScore = parseInt(savedHighScore, 10);
    }
  }

  // Reinicia la partida desde cero (para botón de Game Over o al iniciar)
  startNewGame() {
    this.score = 0;
    this.lives = 3;
    this.isGameOver = false;
    this.startNewRound();
  }

  startNewRound() {
    if (this.lives <= 0) {
      this.isGameOver = true;
      return;
    }

    this.isLoading = true;
    this.isRevealed = false;
    this.userGuessedCorrectly = false;

    // 151 Pokémon de la 1ª generación (puedes subirlo si quieres)
    const randomIds = this.generate4RandomIds(151);
    const correctId = randomIds[Math.floor(Math.random() * randomIds.length)];

    this.pokemonService.getPokemon(correctId).subscribe({
      next: (fullData) => {
        this.ngZone.run(() => {
          this.targetPokemon = fullData;
          this.fetchOptionNames(randomIds);
        });
      },
      error: (err) => {
        console.error('Error al cargar Pokémon para el juego:', err);
        this.isLoading = false;
      }
    });
  }

  private fetchOptionNames(ids: number[]) {
    const requests = ids.map(id => this.pokemonService.getPokemon(id).toPromise());

    Promise.all(requests).then(results => {
      this.ngZone.run(() => {
        this.options = results.map(p => ({ id: p.id, name: p.name }));
        this.isLoading = false;
        this.cdr.detectChanges();
      });
    });
  }

  checkAnswer(option: Option) {
    if (this.isRevealed || this.isGameOver) return;

    this.isRevealed = true;

    if (option.id === this.targetPokemon.id) {
      this.userGuessedCorrectly = true;
      this.score += 10;

      // Actualizar récord
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('pokemon_game_highscore', this.highScore.toString());
      }
    } else {
      this.userGuessedCorrectly = false;
      this.lives -= 1; // 💔 Restamos una vida

      if (this.lives === 0) {
        this.isGameOver = true;
      }
    }

    this.cdr.detectChanges();
  }

  private generate4RandomIds(max: number): number[] {
    const set = new Set<number>();
    while (set.size < 4) {
      set.add(Math.floor(Math.random() * max) + 1);
    }
    return Array.from(set);
  }
}
