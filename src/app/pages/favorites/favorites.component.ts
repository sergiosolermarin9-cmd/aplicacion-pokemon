import { Component, inject, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { PokemonService } from '../../services/pokemon.service';
import { PokemonCardComponent } from '../../components/pokemon-card/pokemon-card.component';
import { PokemonDetailComponent } from '../../components/pokemon-detail/pokemon-detail.component';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PokemonCardComponent,
    PokemonDetailComponent
  ],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css'
})
export class FavoritesComponent {

  public favoritesService = inject(FavoritesService);
  private pokemonService = inject(PokemonService);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  selectedPokemonId: any = null;

  selectPokemon(pokemon: any) {
    const idOrName = pokemon?.id || pokemon?.name;
    if (!idOrName) return;

    this.pokemonService.getPokemon(idOrName).subscribe({
      next: (fullData) => {
        this.ngZone.run(() => {
          this.selectedPokemonId = fullData;
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('❌ ERROR al llamar a la API:', err);
      }
    });
  }

  clearSelection() {
    this.selectedPokemonId = null;
  }
}
