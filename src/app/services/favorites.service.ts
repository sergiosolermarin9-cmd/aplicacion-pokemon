import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private storageKey = 'pokemon_favorites';

  // Usamos un Signal inicializado con lo que haya en localStorage
  favorites = signal<any[]>(this.loadFromStorage());

  // Cargar de localStorage
  private loadFromStorage(): any[] {
    const saved = localStorage.getItem(this.storageKey);
    return saved ? JSON.parse(saved) : [];
  }

  // Guardar en localStorage
  private saveToStorage(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.favorites()));
  }

  // Saber si un Pokémon es favorito
  isFavorite(id: number | string): boolean {
    return this.favorites().some(p => p.id === id);
  }

  // Alternar (Añadir / Quitar)
  toggleFavorite(pokemon: any): void {
    if (!pokemon) return;

    const current = this.favorites();
    const exists = current.some(p => p.id === pokemon.id);

    if (exists) {
      // Si ya existe, lo quitamos
      this.favorites.set(current.filter(p => p.id !== pokemon.id));
    } else {
      // Si no existe, lo añadimos
      this.favorites.set([...current, pokemon]);
    }

    this.saveToStorage();
  }
}
