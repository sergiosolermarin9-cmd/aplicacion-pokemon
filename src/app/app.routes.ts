import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component')
      .then(c => c.HomeComponent)
  },
  {
    path: 'favorites',
    loadComponent: () =>
      import('./pages/favorites/favorites.component')
      .then(c => c.FavoritesComponent)
  },
  {
    path: 'team', // ⚔️ NUEVA RUTA PARA EL EQUIPO
    loadComponent: () =>
      import('./pages/team/team.component')
      .then(c => c.TeamComponent)
  },
  {
    path: 'pokemon/:id',
    loadComponent: () =>
      import('./components/pokemon-detail/pokemon-detail.component')
      .then(c => c.PokemonDetailComponent)
  },
  {
    path: 'game',
    loadComponent: () =>
      import('./pages/game/game.component')
      .then(c => c.GameComponent)
  },
  {
    path: 'battle',
    loadComponent: () => import('./pages/battle/battle.component').then(m => m.BattleComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
