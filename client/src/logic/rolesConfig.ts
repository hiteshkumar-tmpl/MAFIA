import type { RoleName, Player } from '../types';

export function defaultRoleMix(total: number): Record<RoleName, number> {
  if (total < 5) return { Villager: 0, Mafia: 0, Healer: 0 };
  
  if (total <= 6) {
    return {
      Mafia: 1,
      Healer: 1,
      Villager: total - 2
    };
  }
  
  if (total <= 9) {
    return {
      Mafia: 2,
      Healer: 1,
      Villager: total - 3
    };
  }
  
  // 10-12 players
  return {
    Mafia: 3,
    Healer: 1,
    Villager: total - 4
  };
}

export const nightOrder: RoleName[] = ["Mafia", "Healer"];

export function checkWin(alive: Player[]): { winner?: "Village" | "Mafia"; reason?: string } | null {
  const mafiaCount = alive.filter(p => p.role === "Mafia").length;
  const nonMafiaCount = alive.length - mafiaCount;
  
  if (mafiaCount === 0) {
    return {
      winner: "Village",
      reason: "All mafia have been eliminated."
    };
  }
  
  if (mafiaCount >= nonMafiaCount) {
    return {
      winner: "Mafia",
      reason: "Mafia now control the vote."
    };
  }
  
  return null;
}

export function getRoleDescription(role: RoleName): string {
  switch (role) {
    case "Villager":
      return "No night action. Discuss by day and vote wisely.";
    case "Mafia":
      return "At night, secretly pick a target.";
    case "Healer":
      return "Each night, protect one player (you can protect yourself).";
    default:
      return "";
  }
}
