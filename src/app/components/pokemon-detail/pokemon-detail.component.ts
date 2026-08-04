import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonService } from '../../services/pokemon.service';
import { TeamService } from '../../services/team.service'; // 👈 1. Importamos el TeamService

@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pokemon-detail.component.html',
  styleUrl: './pokemon-detail.component.css'
})
export class PokemonDetailComponent implements OnChanges {
  @Input() pokemon: any;
  @Output() onSelectPokemon = new EventEmitter<any>(); // 🧬 Emitir evento para seleccionar evolución

  private pokemonService = inject(PokemonService);
  private cdr = inject(ChangeDetectorRef);
  public teamService = inject(TeamService); // 👈 2. Inyectamos el servicio de equipo

  isShiny: boolean = false;
  isPlayingSound: boolean = false; // Controls the sound animation state
  evolutions: any[] = []; // 🧬 Almacena la cadena evolutiva

  // Se ejecuta automáticamente al cargar el componente o cambiar el Pokémon seleccionado
  ngOnChanges(changes: SimpleChanges) {
    if (changes['pokemon'] && this.pokemon) {
      this.isShiny = false; // Resetea el Shiny al cambiar de Pokémon
      this.loadEvolutions();
    }
  }

  // 🧬 Carga las evoluciones desde el servicio
  loadEvolutions() {
    if (!this.pokemon?.id) return;

    this.pokemonService.getEvolutions(this.pokemon.id).subscribe({
      next: (evos) => {
        this.evolutions = evos;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar las evoluciones:', err)
    });
  }

  // 🧬 Método al hacer clic en una miniatura de la cadena
  selectEvolution(evo: any) {
    this.onSelectPokemon.emit(evo);
  }

  toggleShiny() {
    this.isShiny = !this.isShiny;
  }

  // ⚔️ 3. Función para añadir o quitar del equipo actual
  toggleTeamMember() {
    if (!this.pokemon) return;

    if (this.teamService.isInTeam(this.pokemon.id)) {
      this.teamService.removeFromTeam(this.pokemon.id);
    } else {
      this.teamService.addToTeam(this.pokemon);
    }
  }

  // 🔊 Función para reproducir el grito del Pokémon
  playCry() {
    const audioUrl = this.pokemon?.cries?.latest || this.pokemon?.cries?.legacy;

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      this.isPlayingSound = true;

      audio.play().then(() => {
        // Reproduciendo...
      }).catch(err => {
        console.error('Error al reproducir el grito:', err);
        this.isPlayingSound = false;
      });

      // Cuando termina el sonido, quitamos la animación
      audio.onended = () => {
        this.isPlayingSound = false;
      };
    }
  }
}
