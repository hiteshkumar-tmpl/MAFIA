import type { GameState, GamePhase, Player, RoleName } from '../types';
import { defaultRoleMix, checkWin } from './rolesConfig';
import { resolveNight } from './nightResolver';
import { shuffle } from '../utils/rng';

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function createInitialState(): GameState {
  return {
    players: [],
    phase: "SETUP",
    dayCount: 0,
    night: {
      pendingElimination: null,
      protectedPlayerId: null
    },
    votes: {}
  };
}

export function startGame(state: GameState, playerNames: string[]): GameState {
  if (playerNames.length < 5) {
    throw new Error("Need at least 5 players to start");
  }
  
  // Generate role assignments
  const roleMix = defaultRoleMix(playerNames.length);
  const roles: RoleName[] = [];
  
  // Create role array
  for (let i = 0; i < roleMix.Mafia; i++) roles.push("Mafia");
  for (let i = 0; i < roleMix.Healer; i++) roles.push("Healer");
  for (let i = 0; i < roleMix.Villager; i++) roles.push("Villager");
  
  // Shuffle roles
  const shuffledRoles = shuffle(roles);
  
  // Create players
  const players: Player[] = playerNames.map((name, index) => ({
    id: generateId(),
    name: name.trim(),
    role: shuffledRoles[index],
    alive: true
  }));
  
  return {
    ...state,
    players,
    phase: "ROLE_REVEAL"
  };
}

export function nextPhase(state: GameState): GameState {
  const newState = { ...state };
  
  switch (state.phase) {
    case "SETUP":
      // Can only go to ROLE_REVEAL via startGame
      break;
      
    case "ROLE_REVEAL":
      newState.phase = "NIGHT";
      break;
      
    case "NIGHT":
      // Resolve night actions
      const resolvedState = resolveNight(newState);
      resolvedState.phase = "DAY";
      resolvedState.dayCount += 1;
      return resolvedState;
      
    case "DAY":
      newState.phase = "VOTING";
      newState.votes = {};
      break;
      
    case "VOTING":
      newState.phase = "CHECK_WIN";
      break;
      
    case "CHECK_WIN":
      const alivePlayers = newState.players.filter(p => p.alive);
      const winResult = checkWin(alivePlayers);
      
      if (winResult) {
        newState.winner = winResult.winner;
        newState.winReason = winResult.reason;
        newState.phase = "END";
      } else {
        newState.phase = "NIGHT";
        newState.night = {
          pendingElimination: null,
          protectedPlayerId: null
        };
      }
      break;
      
    case "END":
      // Can only restart via resetGame
      break;
  }
  
  return newState;
}

export function applyNightChoice(
  state: GameState,
  role: RoleName,
  targetId: string | null
): GameState {
  const newState = { ...state };
  
  if (role === "Mafia") {
    newState.night.pendingElimination = targetId;
  } else if (role === "Healer") {
    newState.night.protectedPlayerId = targetId;
  }
  
  return newState;
}

export function applyVote(
  state: GameState,
  voterId: string,
  targetId: string
): GameState {
  const newState = { ...state };
  newState.votes = { ...newState.votes, [voterId]: targetId };
  return newState;
}

export function applyDayElimination(
  state: GameState,
  eliminatedId: string
): GameState {
  const newState = { ...state };
  
  // Handle case where no one is eliminated (tie vote)
  if (eliminatedId === '') {
    // No elimination - just return the state unchanged
    return newState;
  }
  
  // Normal elimination
  newState.players = newState.players.map(p =>
    p.id === eliminatedId ? { ...p, alive: false } : p
  );
  return newState;
}

export function resetGame(): GameState {
  return createInitialState();
}
