import { Component, inject, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonService } from '../../services/pokemon.service';
import { PokemonCardComponent } from '../../components/pokemon-card/pokemon-card.component';
import { FormsModule } from '@angular/forms';
import { PokemonDetailComponent } from '../../components/pokemon-detail/pokemon-detail.component';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { TeamService } from '../../services/team.service'; // ⚔️ IMPORTADO

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    PokemonCardComponent,
    PokemonDetailComponent,
    FormsModule,
    RouterLink
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {

  private pokemonService = inject(PokemonService);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);
  public favoritesService = inject(FavoritesService);
  public teamService = inject(TeamService); // ⚔️ INYECTADO PARA LA CABECERA

  isDarkMode: boolean = false; // 🌙 Controla si el modo oscuro está activo
  pokemons: any[] = [];
  filteredPokemons: any[] = [];

  search = '';
  selectedPokemonId: any = null;

  // 🏷️ 1. Lista de tipos y tipo actualmente seleccionado
  types: string[] = [
    'todos', 'grass', 'fire', 'water', 'electric', 'bug',
    'normal', 'poison', 'ground', 'flying', 'psychic',
    'rock', 'ghost', 'ice', 'dragon', 'steel', 'dark', 'fairy'
  ];
  selectedType: string = 'todos';

  ngOnInit() {
    this.pokemonService.getPokemonList().subscribe(data => {
      this.ngZone.run(() => {
        this.pokemons = data;
        this.filterPokemon(); // Aplicamos el filtro al cargar por primera vez
        this.cdr.detectChanges();
      });
    });
  }

  // 🏷️ 2. Función para cambiar el tipo seleccionado
  selectType(type: string) {
    this.selectedType = type;
    this.filterPokemon();
  }

  // 🏷️ 3. Filtro combinado: texto de búsqueda + tipo seleccionado
  filterPokemon() {
    this.filteredPokemons = this.pokemons.filter(p => {
      // Coincidencia por nombre (buscador)
      const matchesSearch = p.name
        .toLowerCase()
        .includes(this.search.toLowerCase());

      // Coincidencia por tipo seleccionado
      const matchesType = this.selectedType === 'todos' ||
        p.types?.some((t: any) => t.type.name === this.selectedType);

      return matchesSearch && matchesType;
    });
  }

  // Métodos para seleccionar y deseleccionar
  selectPokemon(pokemon: any) {
    console.log('👉 1. Has hecho clic en:', pokemon);

    const idOrName = pokemon?.id || pokemon?.name;
    console.log('👉 2. Buscando en API con ID/Nombre:', idOrName);

    if (!idOrName) {
      return;
    }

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

  // 🧬 NUEVO MÉTODO: Maneja el clic en las tarjetas de evolución
  onEvolutionSelected(evo: any) {
    // Reutilizamos selectPokemon y subimos la pantalla suavemente
    this.selectPokemon(evo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clearSelection() {
    this.selectedPokemonId = null;
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;

    // Alternamos la clase 'dark-mode' en el <body> del documento
    if (this.isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }
}
