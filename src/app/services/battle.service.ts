import { Injectable, signal } from '@angular/core';
import { getTypeMultiplier } from '../utils/type-chart';

export interface Move {
  name: string;
  type: string;
  power: number;
}

@Injectable({ providedIn: 'root' })
export class BattleService {
  activePlayerPokemon = signal<any | null>(null);
  enemyPokemon = signal<any | null>(null);

  // 💚 Registro de vida individual por ID de Pokémon
  teamHpMap = signal<Record<number, number>>({});
  enemyHp = signal<number>(100);

  isPlayerTurn = signal<boolean>(true);
  battleLog = signal<string[]>([]);

  // Getter para saber la vida del Pokémon que está peleando ahora
  get activePlayerHp(): number {
    const active = this.activePlayerPokemon();
    if (!active) return 0;
    return this.teamHpMap()[active.id] ?? 100;
  }

  // Inicializa el combate con el equipo completo
  startBattle(playerPkmn: any, enemyPkmn: any, fullTeam: any[] = []) {
    this.activePlayerPokemon.set(playerPkmn);
    this.enemyPokemon.set(enemyPkmn);
    this.enemyHp.set(100);

    // Inicializamos al 100% de vida a todos los Pokémon del equipo
    const initialHpMap: Record<number, number> = {};
    const teamToInit = fullTeam.length > 0 ? fullTeam : [playerPkmn];
    teamToInit.forEach(p => {
      initialHpMap[p.id] = 100;
    });
    this.teamHpMap.set(initialHpMap);

    this.isPlayerTurn.set(true);
    this.battleLog.set([`¡Comienza el combate entre ${playerPkmn.name.toUpperCase()} y ${enemyPkmn.name.toUpperCase()}!`]);
  }

  // Ejecuta un ataque del jugador
  executePlayerMove(move: Move) {
    if (!this.isPlayerTurn() || this.enemyHp() <= 0 || this.activePlayerHp <= 0) return;

    const attacker = this.activePlayerPokemon();
    const defender = this.enemyPokemon();
    const defenderType = defender.types?.[0]?.type?.name || 'normal';

    // 🛡️ Lectura segura de stats con valores por defecto
    const attackStat = attacker.stats?.[1]?.base_stat || 65;
    const defenseStat = defender.stats?.[2]?.base_stat || 60;

    const mult = getTypeMultiplier(move.type, defenderType);
    const damage = Math.max(8, Math.floor((move.power * (attackStat / defenseStat)) * mult / 3));

    const newHp = Math.max(0, this.enemyHp() - damage);
    this.enemyHp.set(newHp);

    let logText = `¡${attacker.name.toUpperCase()} usó ${move.name} e hizo ${damage} de daño!`;
    if (mult > 1) logText += ' ¡Es súper eficaz!';
    if (mult < 1 && mult > 0) logText += ' No es muy eficaz...';

    this.addLog(logText);

    if (newHp === 0) {
      this.addLog(`¡${defender.name.toUpperCase()} se ha debilitado! ¡Has ganado! 🎉`);
      return;
    }

    // Pasa el turno a la IA del rival
    this.isPlayerTurn.set(false);
    setTimeout(() => this.executeEnemyTurn(), 1200);
  }

  // Turno automático del rival
  private executeEnemyTurn() {
    const active = this.activePlayerPokemon();
    if (!active || this.activePlayerHp <= 0) return;

    const attacker = this.enemyPokemon();
    const damage = Math.floor(Math.random() * 15) + 10;

    const currentHp = this.activePlayerHp;
    const newHp = Math.max(0, currentHp - damage);

    // Actualizamos únicamente la vida del Pokémon activo en la lista
    this.teamHpMap.update(map => ({
      ...map,
      [active.id]: newHp
    }));

    this.addLog(`¡${attacker.name.toUpperCase()} enemigo atacó e hizo ${damage} de daño!`);

    if (newHp === 0) {
      this.addLog(`¡${active.name.toUpperCase()} se ha debilitado! Cambia de Pokémon. 💀`);
    }

    this.isPlayerTurn.set(true);
  }

  // Cambiar de Pokémon en combate
  switchPokemon(newPokemon: any) {
    const newPokemonHp = this.teamHpMap()[newPokemon.id] ?? 100;
    if (newPokemonHp <= 0) {
      this.addLog(`¡${newPokemon.name.toUpperCase()} está debilitado y no puede luchar!`);
      return;
    }

    this.activePlayerPokemon.set(newPokemon);
    this.addLog(`¡Adelante ${newPokemon.name.toUpperCase()}!`);

    // Cambiar de Pokémon gasta un turno
    this.isPlayerTurn.set(false);
    setTimeout(() => this.executeEnemyTurn(), 1200);
  }

  private addLog(message: string) {
    this.battleLog.update(logs => [message, ...logs]);
  }
}
