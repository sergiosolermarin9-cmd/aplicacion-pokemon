import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, switchMap, Observable } from 'rxjs'; // 👈 Importamos Observable

@Injectable({
  providedIn: 'root'
})
export class PokemonService {

  private http = inject(HttpClient);
  private api = 'https://pokeapi.co/api/v2';

  getPokemon(id: number | string) {
    return this.http.get<any>(`${this.api}/pokemon/${id}`);
  }

  getPokemonList() {
    return this.http
      .get<any>(`${this.api}/pokemon?limit=386`)
      .pipe(
        switchMap((response: any) => {
          // 💡 Decimos explícitamente a TypeScript que es un array de Observables: Observable<any>[]
          const detailRequests: Observable<any>[] = response.results.map((pokemon: any) =>
            this.http.get<any>(pokemon.url)
          );
          return forkJoin(detailRequests);
        }),
        map((detailsList: any[]) => {
          return detailsList.map((pokemon: any) => ({
            id: pokemon.id,
            name: pokemon.name,
            image: pokemon.sprites?.other?.['official-artwork']?.front_default || pokemon.sprites?.front_default,
            types: pokemon.types // 🏷️ ¡Los tipos ya están incluidos!
          }));
        })
      );
  }

  // 🧬 NUEVO: Obtener la cadena evolutiva
  getEvolutions(pokemonIdOrName: string | number): Observable<any[]> {
    return this.http.get<any>(`${this.api}/pokemon-species/${pokemonIdOrName}`).pipe(
      switchMap(species => this.http.get<any>(species.evolution_chain.url)),
      map(chainData => this.parseEvolutionChain(chainData.chain))
    );
  }

  // Helper recursivo para extraer los Pokémon de la cadena
  private parseEvolutionChain(chainNode: any): any[] {
    const evolutions: any[] = [];

    const extract = (node: any) => {
      if (!node) return;

      // Extraemos el ID numérico de la URL de la especie
      const parts = node.species.url.split('/').filter(Boolean);
      const id = parts[parts.length - 1];

      evolutions.push({
        id: +id,
        name: node.species.name,
        image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
      });

      // Si evoluciona a más formas (ej. Bulbasaur -> Ivysaur, o las ramas de Eevee)
      if (node.evolves_to && node.evolves_to.length > 0) {
        node.evolves_to.forEach((subNode: any) => extract(subNode));
      }
    };

    extract(chainNode);
    return evolutions;
  }
}


