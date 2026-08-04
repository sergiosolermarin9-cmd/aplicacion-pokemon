export interface Move {
  name: string;
  type: string;
  power: number;
}

export const TYPE_MULTIPLIERS: Record<string, Record<string, number>> = {
  fire:     { grass: 2, ice: 2, bug: 2, steel: 2, water: 0.5, fire: 0.5, rock: 0.5, dragon: 0.5 },
  water:    { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  grass:    { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5 },
  electric: { water: 2, flying: 2, electric: 0.5, grass: 0.5, ground: 0 },
  normal:   { rock: 0.5, steel: 0.5, ghost: 0 }
};

export function getTypeMultiplier(attackerType: string, defenderType: string): number {
  return TYPE_MULTIPLIERS[attackerType?.toLowerCase()]?.[defenderType?.toLowerCase()] ?? 1;
}

// ⚔️ Generador de movimientos según el tipo del Pokémon
export function getMockMoves(pokemonType: string): Move[] {
  return [
    { name: 'Placaje', type: 'normal', power: 40 },
    { name: 'Ataque Rápido', type: 'normal', power: 40 },
    { name: 'Golpe Elemental', type: pokemonType || 'normal', power: 65 },
    { name: 'Hiperrayo', type: 'normal', power: 90 }
  ];
}
