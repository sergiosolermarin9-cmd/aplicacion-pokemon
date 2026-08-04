import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  // Signal con el equipo (máximo 6 Pokémon)
  team = signal<any[]>(this.loadFromStorage());

  // 🔔 ESTA ES LA PROPIEDAD QUE FALTABA
  toastMessage = signal<string | null>(null);

  // Añadir un Pokémon al equipo
  addToTeam(pokemon: any): boolean {
    const currentTeam = this.team();

    if (this.isInTeam(pokemon.id)) {
      this.showToast('⚠️ Este Pokémon ya está en tu equipo.');
      return false;
    }

    if (currentTeam.length >= 6) {
      // 👈 Se cambió el alert() por el mensaje toast
      this.showToast('⚠️ Tu equipo ya está lleno (máximo 6 Pokémon).');
      return false;
    }

    // Simplificamos los datos a guardar para no saturar localStorage
    const member = {
      id: pokemon.id,
      name: pokemon.name,
      sprites: pokemon.sprites,
      types: pokemon.types
    };

    const updated = [...currentTeam, member];
    this.team.set(updated);
    this.saveToStorage(updated);

    const pokemonName = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    this.showToast(`⚔️ ¡${pokemonName} se unió a tu equipo!`);
    return true;
  }

  // Quitar del equipo
  removeFromTeam(pokemonId: number) {
    const updated = this.team().filter(p => p.id !== pokemonId);
    this.team.set(updated);
    this.saveToStorage(updated);
    this.showToast('🗑️ Pokémon eliminado del equipo.');
  }

  // Comprobar si ya está en el equipo
  isInTeam(pokemonId: number): boolean {
    return this.team().some(p => p.id === pokemonId);
  }

  // 🔔 Método que activa el mensaje flotante por 3 segundos
  showToast(message: string) {
    this.toastMessage.set(message);
    setTimeout(() => {
      this.toastMessage.set(null);
    }, 3000);
  }

  // Guardar y cargar en localStorage
  private saveToStorage(team: any[]) {
    localStorage.setItem('pokedex_team', JSON.stringify(team));
  }

  private loadFromStorage(): any[] {
    const saved = localStorage.getItem('pokedex_team');
    return saved ? JSON.parse(saved) : [];
  }
}
