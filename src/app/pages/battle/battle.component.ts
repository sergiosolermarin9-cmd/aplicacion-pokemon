import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BattleService } from '../../services/battle.service';
import { TeamService } from '../../services/team.service';
import { getMockMoves, Move } from '../../utils/type-chart';

@Component({
  selector: 'app-battle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './battle.component.html',
  styleUrl: './battle.component.css'
})
export class BattleComponent implements OnInit {
  public battleService = inject(BattleService);
  public teamService = inject(TeamService);
  private router = inject(Router);

  ngOnInit() {
    const team = this.teamService.team();

    // Pokémon inicial del jugador (el primero del equipo o Pikachu por defecto)
    const playerPokemon = team.length > 0 ? team[0] : {
      id: 25,
      name: 'pikachu',
      types: [{ type: { name: 'electric' } }],
      sprites: { front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png' },
      stats: [{ base_stat: 35 }, { base_stat: 55 }, { base_stat: 40 }]
    };

    // Pokémon Rival de prueba
    const enemyPokemon = {
      id: 6,
      name: 'charizard',
      types: [{ type: { name: 'fire' } }],
      sprites: { front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/6.png' },
      stats: [{ base_stat: 78 }, { base_stat: 84 }, { base_stat: 78 }]
    };

    // ⚡ Se pasa 'team' como 3er parámetro para inicializar las barras de vida
    this.battleService.startBattle(playerPokemon, enemyPokemon, team);
  }

  // Obtiene los 4 ataques dinámicos según el tipo del Pokémon que está en la arena
  get activeMoves(): Move[] {
    const active = this.battleService.activePlayerPokemon();
    const primaryType = active?.types?.[0]?.type?.name || 'normal';
    return getMockMoves(primaryType);
  }

  useMove(move: Move) {
    this.battleService.executePlayerMove(move);
  }

  switchPokemon(pokemon: any) {
    this.battleService.switchPokemon(pokemon);
  }

  // 📖 Redirige al usuario de vuelta a la Pokédex (ajusta '/' según la ruta que uses)
  goToPokedex() {
    this.router.navigate(['/']);
  }
}
