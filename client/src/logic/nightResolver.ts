import type { GameState } from '../types';

export function resolveNight(state: GameState): GameState {
  const newState = { ...state };
  const { pendingElimination, protectedPlayerId } = newState.night;
  
  let eliminatedId: string | null = null;
  let reason = "";
  
  if (pendingElimination) {
    if (pendingElimination === protectedPlayerId) {
      // Protection successful
      reason = "The target was protected by the Healer.";
      eliminatedId = null;
    } else {
      // Elimination successful
      eliminatedId = pendingElimination;
      reason = "The Mafia struck in the darkness.";
      
      // Mark player as dead
      newState.players = newState.players.map(p =>
        p.id === eliminatedId ? { ...p, alive: false } : p
      );
    }
  } else {
    // No elimination attempted
    reason = "The night passed peacefully.";
    eliminatedId = null;
  }
  
  // Set resolution and reset transient fields
  newState.night = {
    pendingElimination: null,
    protectedPlayerId: null,
    resolution: { eliminatedId, reason }
  };
  
  return newState;
}
