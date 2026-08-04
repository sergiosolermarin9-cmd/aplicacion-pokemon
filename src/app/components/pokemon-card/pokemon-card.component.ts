import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoritesService } from '../../services/favorites.service';
import { TeamService } from '../../services/team.service';

@Component({
  selector: 'app-pokemon-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pokemon-card.component.html',
  styleUrls: ['./pokemon-card.component.css']
})
export class PokemonCardComponent {
  @Input() pokemon!: any;
  @Output() cardClick = new EventEmitter<any>();

  // Inyectamos el servicio correctamente
  public favoritesService = inject(FavoritesService);
  public TeamService = inject(TeamService);

  // Método para el clic general de la tarjeta
  onClick() {
    this.cardClick.emit(this.pokemon);
  }

  // Método para añadir/quitar de favoritos sin abrir el detalle
  toggleFav(event: Event) {
    event.stopPropagation();
    this.favoritesService.toggleFavorite(this.pokemon);
  }
}
